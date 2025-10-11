import { PrismaClient, UserRole, QueryStatus, ComplaintStatus, UserStatus } from "@prisma/client"
import { hashPassword } from "../lib/auth" // Assuming this function exists and works correctly

const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
})

// --- HELPER FUNCTIONS & DATA ---
const getRandomNumber = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const getRandomElement = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const voterNames = [
    { firstName: "Ramesh", lastName: "Patel" }, { firstName: "Sunita", lastName: "Devi" },
    { firstName: "Amit", lastName: "Singh" }, { firstName: "Kavita", lastName: "Jain" },
    { firstName: "Deepak", lastName: "Gupta" }, { firstName: "Priya", lastName: "Sharma" },
    { firstName: "Rajesh", lastName: "Kumar" }, { firstName: "Anjali", lastName: "Verma" },
    { firstName: "Manoj", lastName: "Tiwari" }, { firstName: "Pooja", lastName: "Mishra" },
    { firstName: "Sanjay", lastName: "Yadav" }, { firstName: "Meena", lastName: "Chauhan" },
    { firstName: "Vikram", lastName: "Rathore" }, { firstName: "Geeta", lastName: "Solanki" },
    { firstName: "Arun", lastName: "Joshi" }, { firstName: "Neha", lastName: "Mehta" },
    { firstName: "Suresh", lastName: "Nair" }, { firstName: "Lata", lastName: "Agrawal" },
    { firstName: "Harish", lastName: "Pandey" }, { firstName: "Rekha", lastName: "Malviya" },
    { firstName: "Gopal", lastName: "Verma" }, { firstName: "Usha", lastName: "Sahu" },
    { firstName: "Chandan", lastName: "Reddy" }, { firstName: "Savita", lastName: "Pawar" },
    { firstName: "Mohan", lastName: "Shukla" }
];

const panchayatQueries = [
    { title: "Irregular Water Supply in Ward 5", description: "The water supply in Ward 5 has been very erratic for the past two weeks. We need a consistent schedule and adequate pressure." },
    { title: "Repair of Damaged Road near Main Market", description: "The main road leading to the market is full of potholes, causing traffic issues and accidents. It needs immediate repair." },
    { title: "Broken Street Lights on Station Road", description: "Most of the street lights on Station Road are not working, making it unsafe to travel at night. Please replace the faulty lights." },
    { title: "Garbage Disposal and Collection Issues", description: "Garbage is not being collected regularly, leading to unhygienic conditions and the risk of diseases. The collection frequency must be increased." },
    { title: "Encroachment on Public Park Land", description: "A section of the community park has been illegally encroached upon by a local vendor. This needs to be cleared." },
];

const userComments = [
    "I completely agree with this. This has been a problem for months.",
    "Thank you for raising this important issue.",
    "What is the timeline for a resolution? We need action now.",
    "The authorities need to look into this matter urgently.",
];

const ratingComments = [
    "Service was quick and efficient.",
    "The staff was very helpful and guided me through the process.",
    "Could be better, the waiting time was too long.",
    "A very clean and well-maintained facility.",
    "I had a terrible experience, nobody was willing to help."
];

const directComplaintData = [
    { subject: "Unresponsive Staff at Office", description: "I visited the office today and the staff was very unhelpful and rude." },
    { subject: "Delay in Service Delivery", description: "The promised service has been delayed by over a week with no communication." },
    { subject: "Misinformation Provided", description: "The information given on the website about the required documents was incorrect." },
    { subject: "Difficulty in Contacting Department", description: "The phone numbers provided for the department are either busy or not answered." },
];

const deniedQueryComplaintData = {
    subject: "Query was Unfairly Declined",
    description: "My query was declined without a proper reason. The justification was vague and unsatisfactory."
};


// --- MAIN SEED FUNCTION ---
async function main() {
  console.log("🌱 Starting seed...")

  
  
  // 1. Create Panchayats
  console.log("\n🏞 Creating Panchayats...")
  const panchayats = await Promise.all([
    prisma.panchayat.create({ data: { name: "Indore Rural Panchayat", district: "Indore", state: "Madhya Pradesh", pincode: "452001", latitude: 22.7196, longitude: 75.8577, contactEmail: "indore.rural@mp.gov.in", contactPhone: "+91-731-2521111" } }),
    prisma.panchayat.create({ data: { name: "Bhopal Rural Panchayat", district: "Bhopal", state: "Madhya Pradesh", pincode: "462001", latitude: 23.2599, longitude: 77.4126, contactEmail: "bhopal.rural@mp.gov.in", contactPhone: "+91-755-2661234" } }),
    prisma.panchayat.create({ data: { name: "Jabalpur Rural Panchayat", district: "Jabalpur", state: "Madhya Pradesh", pincode: "482001", latitude: 23.1815, longitude: 79.9168, contactEmail: "jabalpur.rural@mp.gov.in", contactPhone: "+91-761-2678901" } }),
    prisma.panchayat.create({ data: { name: "Gwalior Rural Panchayat", district: "Gwalior", state: "Madhya Pradesh", pincode: "474001", latitude: 26.2183, longitude: 78.1828, contactEmail: "gwalior.rural@mp.gov.in", contactPhone: "+91-751-2456789" } }),
    prisma.panchayat.create({ data: { name: "Ujjain Panchayat", district: "Ujjain", state: "Madhya Pradesh", pincode: "456001", latitude: 23.1793, longitude: 75.7831, contactEmail: "ujjain@mp.gov.in", contactPhone: "+91-734-2567890" } }),
  ]);
  // 2. Create Users (Admin, Panchayat Staff, and Voters)
  console.log("\n👥 Creating Users...")
  const hashedPassword = await hashPassword("password123")
  
  const adminUser = await prisma.user.create({ data: { email: "admin@reyog.gov.in", password: hashedPassword, name: "System Administrator", phone: "+91-9876543210", role: UserRole.ADMIN } });

  const panchayatUsers = [];
  const allVoterUsers = [];
  let voterNameIndex = 0;

  for (const [index, panchayat] of panchayats.entries()) {
    const panchayatUser = await prisma.user.create({ data: { email: `${panchayat.name.split(' ')[0].toLowerCase()}.staff@reyog.gov.in`, password: hashedPassword, name: `Staff Member ${index + 1}`, phone: `+91-900000000${index}`, role: UserRole.PANCHAYAT, panchayatId: panchayat.id, } });
    panchayatUsers.push(panchayatUser);

    for (let i = 1; i <= 5; i++) {
        const nameInfo = voterNames[voterNameIndex++];
        const voter = await prisma.user.create({ data: { email: `${nameInfo.firstName.toLowerCase()}.voter@gmail.com`, password: hashedPassword, name: `${nameInfo.firstName} ${nameInfo.lastName}`, role: UserRole.VOTER, panchayatId: panchayat.id, wardNumber: i } });
        allVoterUsers.push(voter);
    }
  }


  // --- FINALIZATION ---
  console.log("\n✅ Seed completed successfully!")
  console.log("\n--- Summary ---")
  
  console.log(`- ${panchayats.length} Panchayats`)
  console.log("\n🔐 Login Credentials (Password for all is 'password123'):")
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:")
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    console.log("\n🔌 Disconnecting Prisma Client...")
    await prisma.$disconnect()
  })