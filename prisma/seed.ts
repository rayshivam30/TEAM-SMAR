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
  
  // 2. Create 5 Offices for each Panchayat
  console.log("\n🏤 Creating Offices...")
  const offices = [];
  const officeData = [
      // Indore Offices
      { name: "PHC Rau", address: "Rau, Indore", depIndex: 0 },
      { name: "Govt School Simrol", address: "Simrol, Indore", depIndex: 1 },
      { name: "Water Dept Mhow", address: "Mhow, Indore", depIndex: 2 },
      { name: "Road Office Depalpur", address: "Depalpur, Indore", depIndex: 3 },
      { name: "Sanitation Unit Sanwer", address: "Sanwer, Indore", depIndex: 4 },
      // Bhopal Offices
      { name: "Water Works Kolar", address: "Kolar, Bhopal", depIndex: 2 },
      { name: "Road Dept Berasia", address: "Berasia, Bhopal", depIndex: 3 },
      { name: "Community Hall Phanda", address: "Phanda, Bhopal", depIndex: 0 },
      { name: "High School Huzur", address: "Huzur, Bhopal", depIndex: 1 },
      { name: "Electric Substation", address: "Bairagarh, Bhopal", depIndex: 5 },
      // Jabalpur Offices
      { name: "Sanitation Office Panagar", address: "Panagar, Jabalpur", depIndex: 4 },
      { name: "Health Clinic Sihora", address: "Sihora, Jabalpur", depIndex: 0 },
      { name: "PWD Office Shahpura", address: "Shahpura, Jabalpur", depIndex: 3 },
      { name: "Water Pump House Kundam", address: "Kundam, Jabalpur", depIndex: 2 },
      { name: "Education Office Patan", address: "Patan, Jabalpur", depIndex: 1 },
      // Gwalior Offices
      { name: "Electricity Board Morar", address: "Morar, Gwalior", depIndex: 5 },
      { name: "Primary School Ghatigaon", address: "Ghatigaon, Gwalior", depIndex: 1 },
      { name: "Health Unit Bhitarwar", address: "Bhitarwar, Gwalior", depIndex: 0 },
      { name: "Sanitation Dept Dabra", address: "Dabra, Gwalior", depIndex: 4 },
      { name: "Road Inspector Office", address: "Antari, Gwalior", depIndex: 3 },
      // Ujjain Offices
      { name: "Health Center Nagda", address: "Nagda, Ujjain", depIndex: 0 },
      { name: "PWD Office Khachrod", address: "Khachrod, Ujjain", depIndex: 3 },
      { name: "Water Works Tarana", address: "Tarana, Ujjain", depIndex: 2 },
      { name: "Education Block Mahidpur", address: "Mahidpur, Ujjain", depIndex: 1 },
      { name: "Sanitation Office Ghatiya", address: "Ghatiya, Ujjain", depIndex: 4 },
  ];

  let officeIndex = 0;
  for (const panchayat of panchayats) {
      for (let i = 0; i < 5; i++) {
          const data = officeData[officeIndex++];
          const office = await prisma.office.create({
              data: {
                  name: data.name,
                  address: data.address,
                  latitude: panchayat.latitude + (Math.random() - 0.5) * 0.1,
                  longitude: panchayat.longitude + (Math.random() - 0.5) * 0.1,
                  departmentId: departments[data.depIndex].id,
                  panchayatId: panchayat.id,
              }
          });
          offices.push(office);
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