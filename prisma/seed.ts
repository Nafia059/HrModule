import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const employees = [
  { name: "MRS LUBNA AZWAR", father: "", cnic: "36302-0223308-0", designation: "Group Head", mobile: "3126664127", gender: "Female" },
  { name: "MS. MEHWISH RAFIQ", father: "Muhammad Rafiq", cnic: "3130396664660", designation: "VP", mobile: "03310368356", gender: "Female" },
  { name: "MS. SITWAT MIQDAD", father: "", cnic: "", designation: "Manager", mobile: "03248265653", gender: "Female" },
  { name: "MS HOOR UL AIN", father: "Muhammad Sabtain", cnic: "36302-3690936-8", designation: "Coordinator", mobile: "3150604284", gender: "Female" },
  { name: "MS. HABIBA GILLANI", father: "", cnic: "32402-1389691-4", designation: "Coordinator", mobile: "03138482403", gender: "Female" },
  { name: "MS. NAJIA KHAN", father: "sohail asghar khan", cnic: "36302-7143648-6", designation: "Teacher", mobile: "03117115789", gender: "Female" },
  { name: "MS. MARVI FAISAL", father: "", cnic: "36302-6836495-4", designation: "Teacher", mobile: "03257692607", gender: "Female" },
  { name: "MS. BUSHRA ASLAM", father: "M.Aslam", cnic: "36302-8425962-2", designation: "Teacher", mobile: "03334708553", gender: "Female" },
  { name: "MS. QAISRA SAJJAD", father: "", cnic: "", designation: "Teacher", mobile: "03106145172", gender: "Female" },
  { name: "MS. SAIRA MUZAMIL", father: "", cnic: "36302-2768343-4", designation: "Teacher", mobile: "03069885334", gender: "Female" },
  { name: "MS. SAMMAN KHAN", father: "Mansoor Khan", cnic: "36302-0491047-4", designation: "Teacher", mobile: "03047354007", gender: "Female" },
  { name: "MS. UZMA GERDEZI", father: "Syed yousaf akhtar(late)", cnic: "36302-2488030-2", designation: "Teacher", mobile: "032171291", gender: "Female" },
  { name: "MS. ZARMEENA ZAMEER", father: "Zameer hussain", cnic: "33204-0682832-6", designation: "Teacher", mobile: "03172666933", gender: "Female" },
  { name: "MS NOREEN FATIMA", father: "", cnic: "36302-0577499-4", designation: "Teacher", mobile: "03000743888", gender: "Female" },
  { name: "MS NAVEERA SAHAR", father: "Mushtaq", cnic: "36303-521988746", designation: "Teacher", mobile: "03097247396", gender: "Female" },
  { name: "MS AZRA SULTANA", father: "Syed Muhammad Ahson", cnic: "36303_3698056_2", designation: "Teacher", mobile: "03246314947", gender: "Female" },
  { name: "MS SANA KHURSHEED", father: "", cnic: "", designation: "Teacher", mobile: "+92 300 2446905", gender: "Female" },
  { name: "MS HUMERA HAMEED", father: "M.Hameed asghar faiq", cnic: "36302-9585547-2", designation: "Teacher", mobile: "03317066647", gender: "Female" },
  { name: "MS. SHAHANA MADNI", father: "", cnic: "", designation: "Teacher", mobile: "03336165208", gender: "Female" },
  { name: "MS. RABIA TEHSEEN", father: "", cnic: "", designation: "Teacher", mobile: "03097171675", gender: "Female" },
];

async function main() {
  console.log("Seeding employees...");

  let created = 0;
  for (let i = 0; i < employees.length; i++) {
    const emp = employees[i];
    const empId = `EMP${(i + 1).toString().padStart(3, "0")}`;

    try {
      await prisma.employee.create({
        data: {
          employeeId: empId,
          fullName: emp.name,
          fatherName: emp.father || null,
          cnic: emp.cnic || null,
          designation: emp.designation,
          department: "Teaching Staff",
          employmentType: "permanent",
          gender: emp.gender,
          mobile: emp.mobile,
          isActive: true,
        },
      });
      created++;
    } catch (error) {
      console.error(`Failed to create ${emp.name}:`, error);
    }
  }

  console.log(`Created ${created} employees`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
