import { Request, Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';
import { JWTPayload, AuthenticatedRequest } from '../types';

export const authenticateToken = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    res.status(401).json({
      success: false,
      message: 'Access token không được tìm thấy'
    });
    return;
  }

  const secret = process.env.JWT_SECRET;
  
  if (!secret) {
    res.status(500).json({
      success: false,
      message: 'JWT_SECRET không được cấu hình'
    });
    return;
  }

  try {
    const decoded = jwt.verify(token, secret) as JWTPayload;
    (req as AuthenticatedRequest).user = {
      id: decoded.userId,
      username: decoded.username
    };
    next();
  } catch (error) {
    res.status(403).json({
      success: false,
      message: 'Token không hợp lệ hoặc đã hết hạn'
    });
    return;
  }
};
