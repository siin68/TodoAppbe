import { PrismaClient } from '@prisma/client';

// Tạo Prisma client instance
const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'], // Bật logging để debug
});

// Kiểm tra kết nối database
export const testConnection = async (): Promise<boolean> => {
  try {
    await prisma.$connect();
    console.log('✅ Prisma kết nối database thành công');
    return true;
  } catch (error) {
    console.error('❌ Prisma kết nối database thất bại:', error);
    return false;
  }
};

// Xuất prisma client để sử dụng ở các file khác
export default prisma;
