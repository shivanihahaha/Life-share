import { z } from 'zod';

// ─── Shared literal types ─────────────────────────────────────────────────────
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;
const URGENCY_LEVELS = ['low', 'medium', 'high', 'critical'] as const;

const bloodGroupEnum = z.enum(BLOOD_GROUPS);
const urgencyEnum = z.enum(URGENCY_LEVELS);

// ─── Auth schemas ─────────────────────────────────────────────────────────────
export const registerSchema = z.object({
    email: z.string().email('Must be a valid email address').max(254, 'Email is too long'),
    password: z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .max(128, 'Password is too long'),
    name: z.string().trim().min(1, 'Name cannot be blank').max(100).optional(),
});

export const loginSchema = z.object({
    email: z.string().email('Must be a valid email address'),
    password: z.string().min(1, 'Password is required'),
});

// ─── User update schema ─────────────────────────────────────────────────────
export const updateUserSchema = z.object({
    name: z.string().trim().min(1, 'Name cannot be blank').max(100).optional(),
    phone: z
        .string()
        .trim()
        .max(20, 'Phone number must be 20 characters or fewer')
        .regex(/^[+\d\s\-().]*$/, 'Phone number contains invalid characters')
        .optional(),
    bloodType: bloodGroupEnum.optional(),
});

// ─── Donation schema ─────────────────────────────────────────────────────────
export const createDonationSchema = z.object({
    bloodType: bloodGroupEnum,
    donationDate: z
        .string()
        .min(1, 'Donation date is required')
        .refine((d) => !isNaN(Date.parse(d)), { message: 'Invalid donation date' }),
    donationTime: z
        .string()
        .min(1, 'Donation time is required')
        .regex(/^\d{1,2}:\d{2}(:\d{2})?(\s?(AM|PM))?$/i, 'Invalid time format'),
    centerId: z.string().uuid('Invalid center ID').optional().nullable(),
    notes: z.string().trim().max(500, 'Notes must be 500 characters or fewer').optional().nullable(),
});

// ─── Blood request schema ─────────────────────────────────────────────────────
export const createBloodRequestSchema = z.object({
    patientName: z.string().trim().min(1, 'Patient name is required').max(100),
    bloodGroup: bloodGroupEnum,
    unitsNeeded: z
        .number({ error: 'Units must be a number' })
        .int('Units must be a whole number')
        .min(1, 'At least 1 unit is required')
        .max(50, 'Cannot request more than 50 units'),
    hospital: z.string().trim().min(1, 'Hospital name is required').max(200),
    address: z.string().trim().min(1, 'Address is required').max(300),
    phone: z
        .string()
        .trim()
        .min(7, 'Phone number is too short')
        .max(20)
        .regex(/^[+\d\s\-().]*$/, 'Phone number contains invalid characters'),
    urgency: urgencyEnum.optional().default('medium'),
    reason: z.string().trim().max(500).optional().nullable(),
});

// ─── Emergency schema ─────────────────────────────────────────────────────────
export const emergencySchema = z.object({
    patientName: z.string().trim().min(1, 'Patient name is required').max(100),
    bloodGroup: bloodGroupEnum,
    unitsNeeded: z.number().int().min(1).max(50).optional().default(1),
    hospital: z.string().trim().min(1, 'Hospital is required').max(200),
    address: z.string().trim().min(1, 'Address is required').max(300),
    phone: z
        .string()
        .trim()
        .min(7, 'Contact phone is required')
        .max(20)
        .regex(/^[+\d\s\-().]*$/, 'Phone number contains invalid characters'),
    reason: z.string().trim().max(500).optional().nullable(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type CreateDonationInput = z.infer<typeof createDonationSchema>;
export type CreateBloodRequestInput = z.infer<typeof createBloodRequestSchema>;
export type EmergencyInput = z.infer<typeof emergencySchema>;

// ─── Password flow schemas ─────────────────────────────────────────────────────────────
export const forgotPasswordSchema = z.object({
    email: z.string().email('Must be a valid email address'),
});

export const resetPasswordSchema = z.object({
    email: z.string().email('Must be a valid email address'),
    otp: z.string().length(6, 'OTP must be exactly 6 digits').regex(/^\d+$/, 'OTP must be numeric'),
    newPassword: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

export const changePasswordSchema = z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(8, 'New password must be at least 8 characters').max(128),
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
