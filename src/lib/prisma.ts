import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";


const databaseUrl = process.env.DATABASE_URL;

if(!databaseUrl){
    throw new Error("DATABASE_URL is not set")
}

const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClient | undefined;
};

const prisma = 
        globalForPrisma.prisma ??
        new PrismaClient ({
            adapter: new PrismaPg({connectionString: databaseUrl}),
            transactionOptions: {maxWait: 10_000, timeout: 10_000},
        });

if (process.env.NODE_ENV !== "production"){
    globalForPrisma.prisma = prisma;
}

export default prisma;