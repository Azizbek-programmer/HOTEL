import { PrismaService } from '../../../prisma/prisma.service';
import { Logger } from '@nestjs/common';

export interface ISeeder {
  name: string;
  run(): Promise<void>;
}

export abstract class BaseSeeder implements ISeeder {
  abstract readonly name: string;
  protected readonly logger: Logger;

  constructor(protected readonly prisma: PrismaService) {
    this.logger = new Logger(`${this.constructor.name}`);
  }

  abstract run(): Promise<void>;

  protected async isAlreadySeeded(table: string, where: any): Promise<boolean> {
    const count = await (this.prisma as any)[table].count({ where });
    return count > 0;
  }
}
