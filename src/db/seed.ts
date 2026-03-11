// src/db/seed.ts — run once to add test data, then delete
import 'dotenv/config';
import { db } from './index';
import { pool } from './index';
import { applications, users } from './schema';
import bcrypt from 'bcryptjs';

async function seed() {
    try {
        console.log('🔌 Connecting to database...');
        console.log('   URL:', process.env.DATABASE_URL?.replace(/\/\/.*@/, '//<credentials>@'));

        // Create a default user to assign the seeded applications to
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash("password123", salt);

        const [testUser] = await db.insert(users).values({
            email: "test@example.com",
            passwordHash,
        }).returning();

        console.log(`   👤 Created test user: ${testUser.email} (Password: password123)`);

        const result = await db.insert(applications).values([
            {
                company: 'Acme Corp',
                role: 'Frontend Developer',
                status: 'applied',
                userId: testUser.id,
                appliedAt: new Date('2026-03-01'),
                applicationLink: 'https://acmecorp.example.com/careers/frontend',
                source: 'LinkedIn',
                description: 'Building next-gen UIs using modern web technologies.',
                notes: 'Found on LinkedIn. Looks promising.',
            },
            {
                company: 'Globex Industries',
                role: 'Full Stack Engineer',
                status: 'interviewing',
                userId: testUser.id,
                appliedAt: new Date('2026-02-20'),
                applicationLink: 'https://globex.example.com/jobs/fullstack',
                source: 'Company Website',
                description: 'Working on both frontend and backend systems.',
                notes: 'Second round scheduled for next week.',
            },
            {
                company: 'Initech',
                role: 'Software Engineer',
                status: 'rejected',
                userId: testUser.id,
                appliedAt: new Date('2026-02-10'),
                applicationLink: 'https://initech.example.com/careers/swe',
                source: 'Indeed',
                description: 'General software engineering role focusing on internal tools.',
                notes: 'They went with someone with more React experience.',
            },
            {
                company: 'Umbrella Corp',
                role: 'TypeScript Developer',
                status: 'applied',
                userId: testUser.id,
                appliedAt: new Date('2026-03-09'),
                applicationLink: 'https://umbrella.example.com/careers/ts-dev',
                source: 'Referral',
                description: 'Lead TypeScript developer for new greenfield project.',
                notes: 'Applied yesterday. Waiting to hear back.',
            },
        ]).returning();

        console.log(`✅ Seed data inserted! ${result.length} rows created:`);
        for (const row of result) {
            console.log(`   - [${row.id}] ${row.company} — ${row.role} (${row.status})`);
        }
    } catch (error) {
        console.error('❌ Seed failed:', error);
    } finally {
        await pool.end();
        console.log('🔌 Database connection closed.');
    }
}

seed();