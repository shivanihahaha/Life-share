import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // ─── Donation Centers ────────────────────────────────────────────────────────
    const centers = await prisma.donationCenter.createMany({
        data: [
            {
                name: 'City Blood Bank & Donation Center',
                address: '123 Main Street, Downtown, City 10001',
                phone: '(555) 234-5678',
                hours: 'Mon-Fri: 8AM-6PM, Sat: 9AM-4PM',
                latitude: 40.7128,
                longitude: -74.006,
                availability: 'High',
            },
            {
                name: 'Saint Mary Medical Center',
                address: '456 Hospital Avenue, Midtown, City 10002',
                phone: '(555) 345-6789',
                hours: 'Mon-Sun: 7AM-9PM',
                latitude: 40.758,
                longitude: -73.9855,
                availability: 'Medium',
            },
            {
                name: 'Community Health Donation Hub',
                address: '789 Park Boulevard, Westside, City 10003',
                phone: '(555) 456-7890',
                hours: 'Tue-Sat: 9AM-5PM',
                latitude: 40.7484,
                longitude: -74.0059,
                availability: 'High',
            },
            {
                name: 'Regional Red Cross Center',
                address: '321 Liberty Drive, Eastside, City 10004',
                phone: '(555) 567-8901',
                hours: 'Mon-Fri: 9AM-7PM',
                latitude: 40.6892,
                longitude: -74.0445,
                availability: 'Low',
            },
            {
                name: 'University Hospital Blood Bank',
                address: '654 University Road, Campus District, City 10005',
                phone: '(555) 678-9012',
                hours: 'Mon-Fri: 8AM-8PM, Sat-Sun: 10AM-4PM',
                latitude: 40.7282,
                longitude: -73.7949,
                availability: 'Medium',
            },
        ],
        skipDuplicates: true,
    });
    console.log(`  ✓ ${centers.count} donation centers seeded`);

    // ─── Blood Requests (Seekers) ─────────────────────────────────────────────────
    const requests = await prisma.bloodRequest.createMany({
        data: [
            {
                patientName: 'Rajesh Kumar',
                bloodGroup: 'O-',
                unitsNeeded: 3,
                hospital: 'City General Hospital',
                address: '456 Hospital Ave, Midtown, City 12345',
                phone: '(123) 555-0101',
                urgency: 'critical',
                reason: 'Surgery scheduled tomorrow',
                status: 'open',
            },
            {
                patientName: 'Priya Sharma',
                bloodGroup: 'B+',
                unitsNeeded: 2,
                hospital: 'Saint Mary Medical Center',
                address: '789 Medical Drive, City 12346',
                phone: '(123) 555-0102',
                urgency: 'high',
                reason: 'Post-accident recovery',
                status: 'open',
            },
            {
                patientName: 'Mohammed Al-Hassan',
                bloodGroup: 'AB+',
                unitsNeeded: 4,
                hospital: 'Regional Medical Center',
                address: '321 Health Blvd, City 12347',
                phone: '(123) 555-0103',
                urgency: 'medium',
                reason: 'Cancer treatment',
                status: 'open',
            },
            {
                patientName: 'Sarah Johnson',
                bloodGroup: 'A-',
                unitsNeeded: 2,
                hospital: 'University Hospital',
                address: '654 University Rd, City 12348',
                phone: '(123) 555-0104',
                urgency: 'high',
                reason: 'Premature birth complication',
                status: 'open',
            },
            {
                patientName: 'David Chen',
                bloodGroup: 'O+',
                unitsNeeded: 1,
                hospital: 'Downtown Clinic',
                address: '123 Main St, City 12349',
                phone: '(123) 555-0105',
                urgency: 'medium',
                reason: 'Planned surgery next week',
                status: 'open',
            },
        ],
        skipDuplicates: false,
    });
    console.log(`  ✓ ${requests.count} blood requests seeded`);

    // ─── Blood Camps ──────────────────────────────────────────────────────────────
    const camps = await prisma.bloodCamp.createMany({
        data: [
            {
                name: 'Community Blood Drive 2026',
                organizer: 'Red Cross Chapter',
                date: new Date('2026-03-15T09:00:00.000Z'),
                time: '9:00 AM - 4:00 PM',
                location: 'City Community Center',
                address: '100 Community Ave, Downtown, City 10001',
                latitude: 40.7128,
                longitude: -74.006,
                spotsTotal: 100,
                spotsRegistered: 23,
                tags: ['walk-in', 'refreshments', 'all-blood-types'],
                status: 'upcoming',
            },
            {
                name: 'Tech Campus Donation Drive',
                organizer: 'TechCorp Employee Welfare',
                date: new Date('2026-03-22T10:00:00.000Z'),
                time: '10:00 AM - 3:00 PM',
                location: 'TechCorp HQ Lobby',
                address: '500 Innovation Blvd, Tech District, City 10006',
                latitude: 40.748,
                longitude: -73.985,
                spotsTotal: 60,
                spotsRegistered: 41,
                tags: ['corporate', 'appointment-required'],
                status: 'upcoming',
            },
            {
                name: 'University Health Week Drive',
                organizer: "City University Medical Student Association",
                date: new Date('2026-04-05T08:00:00.000Z'),
                time: '8:00 AM - 5:00 PM',
                location: 'University Student Center',
                address: '654 University Rd, Campus District, City 10005',
                latitude: 40.7282,
                longitude: -73.7949,
                spotsTotal: 150,
                spotsRegistered: 12,
                tags: ['students', 'walk-in', 'all-blood-types', 'free-lunch'],
                status: 'upcoming',
            },
        ],
        skipDuplicates: true,
    });
    console.log(`  ✓ ${camps.count} blood camps seeded`);

    console.log('\n✅ Seeding complete!');
}

main()
    .catch((e) => {
        console.error('❌ Seed failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
