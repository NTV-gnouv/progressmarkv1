const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');
const prisma = require('../config/database');
const { generateAccessToken, generateRefreshToken } = require('../config/jwt');
const { sendEmail } = require('../config/email');
const notificationService = require('./notificationService');

class AuthService {
  async register({ fullName, email, phone, password }) {
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new Error('Email already registered');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        fullName,
        email,
        phone,
        passwordHash,
        status: 'active',
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        status: true,
        createdAt: true,
      },
    });

    // Check for pending invitations
    const pendingInvitations = await prisma.invitation.findMany({
      where: {
        email,
        status: 'pending',
        expiresAt: {
          gte: new Date(),
        },
      },
      include: {
        team: {
          select: {
            id: true,
            name: true,
          },
        },
        invitedBy: {
          select: {
            fullName: true,
          },
        },
      },
    });

    // Don't create notifications - invitations will be shown in inbox directly

    // Generate tokens
    const accessToken = generateAccessToken(Number(user.id));
    const refreshToken = generateRefreshToken(Number(user.id));

    // Store refresh token
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt,
      },
    });

    return {
      user: {
        ...user,
        id: Number(user.id),
      },
      accessToken,
      refreshToken,
      pendingInvitations: pendingInvitations.length,
    };
  }

  async login({ email, password }) {
    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new Error('Invalid email or password');
    }

    if (user.status !== 'active') {
      throw new Error('Account is disabled');
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);

    if (!isValidPassword) {
      throw new Error('Invalid email or password');
    }

    // Generate tokens
    const accessToken = generateAccessToken(Number(user.id));
    const refreshToken = generateRefreshToken(Number(user.id));

    // Store refresh token
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt,
      },
    });

    // Check for pending invitations
    const pendingInvitations = await prisma.invitation.findMany({
      where: {
        email,
        status: 'pending',
        expiresAt: {
          gte: new Date(),
        },
      },
    });

    return {
      user: {
        id: Number(user.id),
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        status: user.status,
      },
      accessToken,
      refreshToken,
      pendingInvitations: pendingInvitations.length,
    };
  }

  async refreshToken(refreshToken) {
    // Find refresh token
    const tokenRecord = await prisma.refreshToken.findFirst({
      where: {
        token: refreshToken,
        expiresAt: {
          gte: new Date(),
        },
      },
      include: {
        user: true,
      },
    });

    if (!tokenRecord) {
      throw new Error('Invalid or expired refresh token');
    }

    if (tokenRecord.user.status !== 'active') {
      throw new Error('Account is disabled');
    }

    // Generate new tokens
    const accessToken = generateAccessToken(Number(tokenRecord.userId));
    const newRefreshToken = generateRefreshToken(Number(tokenRecord.userId));

    // Delete old refresh token
    await prisma.refreshToken.delete({
      where: { id: tokenRecord.id },
    });

    // Store new refresh token
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await prisma.refreshToken.create({
      data: {
        userId: tokenRecord.userId,
        token: newRefreshToken,
        expiresAt,
      },
    });

    return {
      accessToken,
      refreshToken: newRefreshToken,
    };
  }

  async logout(refreshToken) {
    // Delete refresh token
    await prisma.refreshToken.deleteMany({
      where: { token: refreshToken },
    });

    return { message: 'Logged out successfully' };
  }

  async forgotPassword(email) {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Don't reveal if email exists
      return { message: 'If the email exists, a reset link will be sent' };
    }

    // Generate reset token
    const resetToken = uuidv4();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1); // 1 hour expiry

    // Store reset token in refresh_tokens table temporarily
    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: `reset_${resetToken}`,
        expiresAt,
      },
    });

    // Send email
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    
    await sendEmail({
      to: email,
      subject: 'Password Reset Request',
      html: `
        <h1>Password Reset</h1>
        <p>You requested to reset your password.</p>
        <p>Click the link below to reset your password:</p>
        <a href="${resetUrl}">${resetUrl}</a>
        <p>This link will expire in 1 hour.</p>
        <p>If you didn't request this, please ignore this email.</p>
      `,
      text: `Password Reset: ${resetUrl}`,
    }).catch(err => console.error('Email send error:', err));

    return { message: 'If the email exists, a reset link will be sent' };
  }

  async resetPassword(token, password) {
    // Find reset token
    const tokenRecord = await prisma.refreshToken.findFirst({
      where: {
        token: `reset_${token}`,
        expiresAt: {
          gte: new Date(),
        },
      },
    });

    if (!tokenRecord) {
      throw new Error('Invalid or expired reset token');
    }

    // Hash new password
    const passwordHash = await bcrypt.hash(password, 10);

    // Update user password
    await prisma.user.update({
      where: { id: tokenRecord.userId },
      data: { passwordHash },
    });

    // Delete reset token
    await prisma.refreshToken.delete({
      where: { id: tokenRecord.id },
    });

    return { message: 'Password reset successfully' };
  }

  async getProfile(userId) {
    const user = await prisma.user.findUnique({
      where: { id: BigInt(userId) },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    return {
      ...user,
      id: Number(user.id),
    };
  }

  async updateProfile(userId, data) {
    const updateData = {};
    
    if (data.fullName) updateData.fullName = data.fullName;
    if (data.phone !== undefined) updateData.phone = data.phone;
    
    if (data.password) {
      updateData.passwordHash = await bcrypt.hash(data.password, 10);
    }

    const user = await prisma.user.update({
      where: { id: BigInt(userId) },
      data: updateData,
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        status: true,
        updatedAt: true,
      },
    });

    return {
      ...user,
      id: Number(user.id),
    };
  }
}

module.exports = new AuthService();
