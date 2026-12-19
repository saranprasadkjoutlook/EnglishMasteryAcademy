import {
  CefrCode,
  CompetencyType,
  PrismaClient,
  PublicationStatus,
} from '@prisma/client';
import { randomBytes, scryptSync } from 'node:crypto';

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${hash}`;
}

async function main(): Promise<void> {
  const roleNames = [
    ['STUDENT', 'Standard student learner'],
    ['TEACHER', 'Teacher and course facilitator'],
    ['ACADEMIC_ADMIN', 'Course and curriculum administrator'],
    ['SUPER_ADMIN', 'Full platform administrator'],
  ] as const;

  const permissions = [
    ['students.read', 'View student records'],
    ['students.manage', 'Manage student records'],
    ['curriculum.manage', 'Create and manage curriculum'],
    ['roles.manage', 'Manage users and role assignments'],
    ['subscriptions.manage', 'Manage subscriptions and payments'],
    ['media.manage', 'Manage learning and student media'],
    ['platform.manage', 'Configure platform settings'],
  ] as const;

  for (const [name, description] of roleNames) {
    await prisma.role.upsert({
      where: { name },
      update: { description },
      create: { name, description },
    });
  }

  for (const [key, description] of permissions) {
    await prisma.permission.upsert({
      where: { key },
      update: { description },
      create: { key, description },
    });
  }

  const academicRole = await prisma.role.findUniqueOrThrow({ where: { name: 'ACADEMIC_ADMIN' } });
  const teacherRole = await prisma.role.findUniqueOrThrow({ where: { name: 'TEACHER' } });
  const superRole = await prisma.role.findUniqueOrThrow({ where: { name: 'SUPER_ADMIN' } });
  const permissionRecords = await prisma.permission.findMany();

  const academicPermissions = permissionRecords.filter((permission) =>
    ['students.read', 'students.manage', 'curriculum.manage'].includes(permission.key),
  );
  const teacherPermissions = permissionRecords.filter((permission) =>
    ['students.read', 'curriculum.manage'].includes(permission.key),
  );
  const superPermissions = permissionRecords;

  for (const permission of teacherPermissions) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: teacherRole.id, permissionId: permission.id } },
      update: {},
      create: { roleId: teacherRole.id, permissionId: permission.id },
    });
  }
  for (const permission of academicPermissions) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: academicRole.id, permissionId: permission.id } },
      update: {},
      create: { roleId: academicRole.id, permissionId: permission.id },
    });
  }
  for (const permission of superPermissions) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: superRole.id, permissionId: permission.id } },
      update: {},
      create: { roleId: superRole.id, permissionId: permission.id },
    });
  }

  const localUsers = [
    ['saran', 'STUDENT', 'saran@example.local', 'DEMO_STUDENT_PASSWORD'],
    ['admin', 'SUPER_ADMIN', 'admin@example.local', 'DEMO_ADMIN_PASSWORD'],
    ['nishitha', 'TEACHER', 'nishitha@example.local', 'DEMO_TEACHER_PASSWORD'],
  ] as const;

  for (const [loginName, roleName, email, passwordEnvironmentKey] of localUsers) {
    const password = process.env[passwordEnvironmentKey];
    if (!password) continue;

    const role = await prisma.role.findUniqueOrThrow({ where: { name: roleName } });
    const user = await prisma.user.upsert({
      where: { loginName },
      update: {
        passwordHash: hashPassword(password),
        email,
        displayName: loginName === 'nishitha' ? 'Nishitha' : loginName === 'admin' ? 'Admin' : 'Saran',
      },
      create: {
        identitySubject: `local:${loginName}`,
        loginName,
        passwordHash: hashPassword(password),
        email,
        displayName: loginName === 'nishitha' ? 'Nishitha' : loginName === 'admin' ? 'Admin' : 'Saran',
      },
    });

    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: user.id, roleId: role.id } },
      update: {},
      create: { userId: user.id, roleId: role.id },
    });
  }

  const levels = [
    [CefrCode.A1, 'Beginner', 1],
    [CefrCode.A2, 'Elementary', 2],
    [CefrCode.B1, 'Intermediate', 3],
    [CefrCode.B2, 'Upper Intermediate', 4],
    [CefrCode.C1, 'Advanced', 5],
    [CefrCode.C2, 'Proficient', 6],
  ] as const;

  for (const [code, name, sortOrder] of levels) {
    await prisma.cefrLevel.upsert({
      where: { code },
      update: { name, sortOrder },
      create: { code, name, sortOrder },
    });
  }

  const b1 = await prisma.cefrLevel.findUniqueOrThrow({ where: { code: CefrCode.B1 } });
  const programme = await prisma.programme.upsert({
    where: { slug: 'general-english' },
    update: { title: 'General English Communication' },
    create: {
      slug: 'general-english',
      title: 'General English Communication',
      summary: 'A structured pathway to confident everyday and professional communication.',
      status: PublicationStatus.PUBLISHED,
    },
  });

  await prisma.course.upsert({
    where: { slug: 'everyday-confident-english-b1' },
    update: { title: 'Everyday Confident English', cefrLevelId: b1.id },
    create: {
      programmeId: programme.id,
      cefrLevelId: b1.id,
      slug: 'everyday-confident-english-b1',
      title: 'Everyday Confident English',
      description: 'Build confident speaking, listening, reading and writing skills at B1.',
      status: PublicationStatus.PUBLISHED,
    },
  });

  await prisma.platformSetting.upsert({
    where: { key: 'ai.daily_message_limit' },
    update: { value: { limit: 30 } },
    create: {
      key: 'ai.daily_message_limit',
      value: { limit: 30 },
      description: 'Maximum AI tutor messages per learner within a rolling day.',
    },
  });

  const competencySeeds = [
    ['grammar-b1', CompetencyType.GRAMMAR, 'B1 Grammar in Context'],
    ['vocabulary-b1', CompetencyType.VOCABULARY, 'B1 Everyday Vocabulary'],
    ['speaking-b1', CompetencyType.SPEAKING, 'B1 Confident Speaking'],
  ] as const;
  for (const [code, type, title] of competencySeeds) {
    const competency = await prisma.competency.upsert({
      where: { code },
      update: { title, type, cefrLevelId: b1.id },
      create: { code, title, type, cefrLevelId: b1.id },
    });
    await prisma.masteryPolicy.upsert({
      where: { competencyId: competency.id },
      update: { minimumScore: 80, evidenceCount: 2, minimumAttempts: 1 },
      create: {
        competencyId: competency.id,
        minimumScore: 80,
        evidenceCount: 2,
        minimumAttempts: 1,
      },
    });
  }

  console.log('Seed completed:', {
    roles: roleNames.length,
    permissions: permissions.length,
    cefrLevels: levels.length,
  });
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
