import { Prisma } from 'generated/prisma';

export const returnUserObject: Prisma.UserSelect = {
  id: true,
  email: true,
  name: true,
  avatarPath: true,
  phone: true,
  password: false
};
