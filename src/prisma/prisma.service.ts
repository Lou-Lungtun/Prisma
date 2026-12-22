import 'dotenv/config';
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../generated/prisma/client.js';


@Injectable()
export class PrismaService extends PrismaClient
    implements OnModuleInit, OnModuleDestroy {

    constructor() {
        const url = process.env.DATABASE_URL;
        if (!url) throw new Error('ต้องกำหนด DATABASE_URL');
        super({
            adapter: new PrismaMariaDb(url),
            log: [{ emit: 'stdout', level: 'query' }]
        });
    }

    //สั่ง connect กับฐานข้อมูล
    async onModuleInit() {
        await this.$connect();
    }
    //สั่ง disconnect กับฐานข้อมูล
    async onModuleDestroy() {
        await this.$disconnect();
    }
}