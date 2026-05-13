import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboardData() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todaysBookings = await this.prisma.booking.count({
      where: {
        createdAt: {
          gte: today,
        },
      },
    });

    const todaysPayments = await this.prisma.payment.aggregate({
      _sum: {
        amount: true,
      },
      where: {
        createdAt: {
          gte: today,
        },
        status: 'success',
      },
    });
    const todaysRoomIncome = todaysPayments._sum.amount || 0;

    // Today's Food Income
    const todaysFoodPayments = await this.prisma.foodOrder.aggregate({
      _sum: {
        totalPrice: true,
      },
      where: {
        createdAt: {
          gte: today,
        },
        paymentStatus: 'paid',
      },
    });
    const todaysFoodIncome = todaysFoodPayments._sum.totalPrice || 0;

    const todaysIncome = todaysRoomIncome + todaysFoodIncome;

    // Total Overall Income (Room Payments)
    const overallPayments = await this.prisma.payment.aggregate({
      _sum: {
        amount: true,
      },
      where: {
        status: 'success',
      },
    });
    
    // Food Orders Revenue
    const foodRevenue = await this.prisma.foodOrder.aggregate({
      _sum: {
        totalPrice: true,
      },
      where: {
        paymentStatus: 'paid',
      }
    });

    // We can also check ServiceRequests if we have an explicit payment mechanism for them, 
    // but typically they are just recorded statuses.

    const totalRevenue = (overallPayments._sum.amount || 0) + (foodRevenue._sum.totalPrice || 0);

    // 3. Most Used Services (derived from Notifications)
    const serviceNotifications = await this.prisma.notification.findMany({
      where: {
        title: {
          startsWith: 'Service Request:',
        },
      },
    });
    
    const serviceCounts: Record<string, number> = {};
    serviceNotifications.forEach(n => {
      const serviceName = n.title.replace('Service Request: ', '');
      serviceCounts[serviceName] = (serviceCounts[serviceName] || 0) + 1;
    });

    const topServices = Object.entries(serviceCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // 4. Top Revenue Generating User
    const topUsers = await this.prisma.payment.groupBy({
      by: ['bookingId'],
      _sum: {
        amount: true,
      },
      where: {
        status: 'success',
      },
    });

    // We need to map bookingId to userId to find the top user.
    // Optimization: query bookings for these payments
    const bookingIds = topUsers.map(p => p.bookingId);
    const bookings = await this.prisma.booking.findMany({
      where: { id: { in: bookingIds } },
      include: { user: true },
    });

    const userRevenue: Record<string, { user: any; total: number }> = {};
    for (const payment of topUsers) {
      if (!payment._sum.amount) continue;
      const booking = bookings.find(b => b.id === payment.bookingId);
      if (booking) {
        const uid = booking.userId;
        if (!userRevenue[uid]) {
          userRevenue[uid] = { user: booking.user, total: 0 };
        }
        userRevenue[uid].total += payment._sum.amount;
      }
    }

    const topRevenueUsers = Object.values(userRevenue)
      .sort((a: any, b: any) => b.total - a.total)
      .slice(0, 5)
      .map(entry => ({
        id: entry.user.id,
        name: entry.user.full_name,
        email: entry.user.email,
        revenue: entry.total,
      }));

    // 5. Total counts
    const totalUsers = await this.prisma.user.count({ where: { role: 'GUEST' } });
    const totalRooms = await this.prisma.room.count();
    const availableRooms = await this.prisma.room.count({ where: { status: 'available' } });
    const occupiedRooms = await this.prisma.room.count({ where: { status: 'occupied' } });
    const totalReviews = await this.prisma.review.count();
    const totalActiveBookings = await this.prisma.booking.count({ where: { status: { in: ['confirmed', 'pending'] } } });

    // 6. Recent Bookings
    const recentBookings = await this.prisma.booking.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { full_name: true, email: true } },
        room: { select: { roomNumber: true, category: true } },
      },
    });

    // 7. Last 7 Days Trend Data
    const trendData: any[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      const nextD = new Date(d);
      nextD.setDate(nextD.getDate() + 1);

      const count = await this.prisma.booking.count({
        where: {
          createdAt: {
            gte: d,
            lt: nextD,
          },
        },
      });

      const revenue = await this.prisma.payment.aggregate({
        _sum: { amount: true },
        where: {
          status: 'success',
          createdAt: { gte: d, lt: nextD }
        }
      });

      const foodRev = await this.prisma.foodOrder.aggregate({
        _sum: { totalPrice: true },
        where: {
          paymentStatus: 'paid',
          createdAt: { gte: d, lt: nextD }
        }
      });

      const dayName = i === 0 ? 'Bugun' : d.toLocaleDateString('uz-UZ', { weekday: 'short' });
      trendData.push({ 
        day: dayName, 
        count, 
        revenue: (revenue._sum.amount || 0) + (foodRev._sum.totalPrice || 0) 
      });
    }

    // 8. System Status Checks
    const unpaidCount = await this.prisma.payment.count({ where: { status: 'pending' } });
    const pendingBookings = await this.prisma.booking.count({ where: { status: 'pending' } });
    const activeStaff = await this.prisma.user.count({ where: { role: 'STAFF', status: 'ACTIVE' } });

    const systemStatus = [
      { label: 'Booking Engine', status: pendingBookings > 50 ? 'Warning' : 'Optimal', color: pendingBookings > 50 ? 'bg-amber-500' : 'bg-emerald-500', note: `${pendingBookings} pending` },
      { label: 'Payment Gateway', status: unpaidCount > 10 ? 'Warning' : 'Optimal', color: unpaidCount > 10 ? 'bg-amber-500' : 'bg-emerald-500', note: `${unpaidCount} unpaid` },
      { label: 'Staff Resources', status: activeStaff < 2 ? 'Critical' : 'Optimal', color: activeStaff < 2 ? 'bg-rose-500' : 'bg-emerald-500', note: `${activeStaff} active` },
      { label: 'Server Instance', status: 'Optimal', color: 'bg-emerald-500', note: `Running` },
    ];

    return {
      overview: {
        todaysIncome,
        todaysBookings,
        totalRevenue: Math.floor(totalRevenue),
        totalUsers,
        totalRooms,
        totalReviews,
        totalActiveBookings,
        availableRooms,
        occupancyRate: totalRooms > 0 ? (occupiedRooms / totalRooms) * 100 : 0
      },
      topServices,
      topRevenueUsers,
      recentBookings,
      trendData,
      systemStatus
    };
  }
}
