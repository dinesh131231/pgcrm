import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import {connectDB} from "../config/db.js";
import User from "../models/User.js";

dotenv.config();

const users = [
  {
    name: "Super Admin",
    email: "admin@pgsaas.com",
    phone: "9999999999",
    password: "Admin@123",
    role: "super_admin",
  },
  {
    name: "PG Owner",
    email: "owner@pgsaas.com",
    phone: "9999999998",
    password: "Owner@123",
    role: "pg_owner",
  },
  {
    name: "PG Tenant",
    email: "tenant@pgsaas.com",
    phone: "9999999997",
    password: "Tenant@123",
    role: "tenant",
  },
];

const seedUsers = async () => {
  try {
    await connectDB();

    for (const userData of users) {
      const existingUser = await User.findOne({
        email: userData.email,
      });

      if (existingUser) {
        console.log(
          `${userData.role} already exists: ${userData.email}`
        );
        continue;
      }

      const hashedPassword = await bcrypt.hash(
        userData.password,
        12
      );

      const user = await User.create({
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        password: hashedPassword,
        role: userData.role,
        isActive: true,
      });

      console.log(
        `Created ${user.role}: ${user.email}`
      );
    }

    console.log("User seeding completed.");
    process.exit(0);
  } catch (error) {
    console.error("Seeder error:", error);
    process.exit(1);
  }
};

seedUsers();