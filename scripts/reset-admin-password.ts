/**
 * Developer-Only Admin Password Reset Utility
 * Usage:
 *   npm run admin:reset-password -- <newPassword> [username]
 * Example:
 *   npm run admin:reset-password -- NewSecurePass2026! Admin
 */
import "dotenv/config";
import { createPrismaClient } from "../src/lib/db";
import { hashPassword } from "../src/lib/auth";

const prisma = createPrismaClient();

async function main() {
  const newPassword = process.argv[2];
  const username = process.argv[3] || "Admin";

  if (!newPassword || newPassword.length < 6) {
    console.error("Usage: npm run admin:reset-password -- <newPassword (min 6 chars)> [username]");
    process.exit(1);
  }

  const user = await prisma.adminUser.findUnique({ where: { username } });
  const passwordHash = hashPassword(newPassword);

  if (user) {
    await prisma.adminUser.update({
      where: { username },
      data: { passwordHash },
    });
    console.log(`Password updated successfully for admin user "${username}".`);
  } else {
    await prisma.adminUser.create({
      data: { username, passwordHash, role: "SUPER_ADMIN" },
    });
    console.log(`Created admin user "${username}" with the specified password.`);
  }
}

main()
  .catch((err) => {
    console.error("Failed to reset admin password:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
