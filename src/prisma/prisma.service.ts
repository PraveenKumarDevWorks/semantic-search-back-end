import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient
    implements OnModuleInit, OnModuleDestroy {

    async onModuleInit() {
        // Called automatically when NestJS starts
        // Connects to PostgreSQL
        await this.$connect();
    }

    async onModuleDestroy() {
        // Called automatically when NestJS shuts down
        // Cleanly closes the DB connection
        await this.$disconnect();
    }
}