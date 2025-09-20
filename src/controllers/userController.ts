import { Request, Response } from 'express';
import prisma from '../prisma';
import { AuthenticatedRequest, ApiResponse } from '../types';

export class UserController {
  // Get all users (for admin or public listing)
  static async getAllUsers(req: Request, res: Response): Promise<Response> {
    try {
      const users = await prisma.user.findMany({
        select: {
          id: true,
          username: true,
          email: true,
          createdAt: true
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      return res.json({
        success: true,
        message: 'Lấy danh sách users thành công',
        data: { users }
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Lỗi server khi lấy danh sách users',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  // Get user by ID
  static async getUserById(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'User ID là bắt buộc'
        });
      }

      const user = await prisma.user.findUnique({
        where: { id: parseInt(id) },
        select: {
          id: true,
          username: true,
          email: true,
          createdAt: true
        }
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User không tồn tại'
        });
      }

      return res.json({
        success: true,
        message: 'Lấy thông tin user thành công',
        data: { user }
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Lỗi server khi lấy thông tin user',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  // Update user profile (authenticated user can update their own profile)
  static async updateProfile(req: Request, res: Response): Promise<Response> {
    try {
      const authReq = req as AuthenticatedRequest;
      const { email } = req.body;
      const userId = authReq.user!.id;

      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email là bắt buộc'
        });
      }

      // Check if new email already exists (excluding current user)
      const existingEmail = await prisma.user.findFirst({
        where: {
          email,
          NOT: {
            id: userId
          }
        }
      });

      if (existingEmail) {
        return res.status(409).json({
          success: false,
          message: 'Email đã được sử dụng bởi user khác'
        });
      }

      // Update user profile
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: { email },
        select: {
          id: true,
          username: true,
          email: true,
          createdAt: true
        }
      });

      return res.json({
        success: true,
        message: 'Cập nhật profile thành công',
        data: { user: updatedUser }
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Lỗi server khi cập nhật profile',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  // Delete user account (authenticated user can delete their own account)
  static async deleteAccount(req: Request, res: Response): Promise<Response> {
    try {
      const authReq = req as AuthenticatedRequest;
      const userId = authReq.user!.id;

      await prisma.user.delete({
        where: { id: userId }
      });

      return res.json({
        success: true,
        message: 'Xóa tài khoản thành công'
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Lỗi server khi xóa tài khoản',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  // Get user count (for statistics)
  static async getUserCount(req: Request, res: Response): Promise<Response> {
    try {
      const count = await prisma.user.count();

      return res.json({
        success: true,
        message: 'Lấy số lượng users thành công',
        data: { count }
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Lỗi server khi lấy số lượng users',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
}
