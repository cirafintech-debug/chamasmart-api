"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = __importStar(require("bcrypt"));
const prisma_service_1 = require("../prisma/prisma.service");
const crypto_1 = require("crypto");
let AuthService = class AuthService {
    prisma;
    jwt;
    constructor(prisma, jwt) {
        this.prisma = prisma;
        this.jwt = jwt;
    }
    async hash(data) {
        const saltRounds = 12;
        return bcrypt.hash(data, saltRounds);
    }
    async verifyHash(data, hash) {
        return bcrypt.compare(data, hash);
    }
    async register(input) {
        const existing = await this.prisma.user.findUnique({
            where: { email: input.email },
        });
        if (existing)
            throw new common_1.BadRequestException('Email already in use');
        const password = await this.hash(input.password);
        const role = input.role && ['admin', 'treasurer', 'member'].includes(input.role)
            ? input.role
            : 'member';
        const user = await this.prisma.user.create({
            data: {
                email: input.email,
                password,
                name: input.name,
                phone: input.phone,
                nationalId: input.nationalId,
                role,
                status: role === 'admin' ? 'active' : 'inactive',
            },
        });
        const tokens = await this.issueTokens(user.id, user.role);
        await this.saveRefreshToken(user.id, tokens.refreshToken);
        return {
            user: {
                id: user.id,
                uid: user.id,
                email: user.email,
                name: user.name,
                phone: user.phone,
                nationalId: user.nationalId,
                profileCompleted: user.profileCompleted,
                role: user.role,
                status: user.status,
            },
            ...tokens,
        };
    }
    async login(input) {
        const user = await this.prisma.user.findUnique({
            where: { email: input.email },
        });
        if (!user)
            throw new common_1.UnauthorizedException('Invalid credentials');
        const ok = await bcrypt.compare(input.password, user.password);
        if (!ok)
            throw new common_1.UnauthorizedException('Invalid credentials');
        const tokens = await this.issueTokens(user.id, user.role);
        await this.saveRefreshToken(user.id, tokens.refreshToken);
        return {
            user: {
                id: user.id,
                uid: user.id,
                email: user.email,
                name: user.name,
                phone: user.phone,
                nationalId: user.nationalId,
                profileImageUrl: user.profileImageUrl,
                profileCompleted: user.profileCompleted,
                role: user.role,
                status: user.status,
            },
            ...tokens,
        };
    }
    async refresh(input) {
        try {
            const payload = this.jwt.verify(input.refreshToken, {
                secret: process.env.REFRESH_SECRET || 'dev-refresh',
            });
            const tokenHash = await this.hash(input.refreshToken);
            const tokens = await this.prisma.refreshToken.findMany({
                where: { userId: payload.sub, revokedAt: null },
            });
            const match = await Promise.any(tokens.map((t) => this.verifyHash(input.refreshToken, t.tokenHash).then((ok) => ok ? t : null))).catch(() => null);
            if (!match)
                throw new common_1.UnauthorizedException('Invalid refresh token');
            await this.prisma.refreshToken.update({
                where: { id: match.id },
                data: { revokedAt: new Date() },
            });
            const user = await this.prisma.user.findUniqueOrThrow({
                where: { id: payload.sub },
            });
            const newTokens = await this.issueTokens(user.id, user.role);
            await this.saveRefreshToken(user.id, newTokens.refreshToken);
            return newTokens;
        }
        catch (e) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
    }
    async requestPasswordReset(email) {
        const user = await this.prisma.user.findUnique({ where: { email } });
        if (!user)
            return { ok: true };
        const raw = base64Url((0, crypto_1.randomBytes)(48));
        const tokenHash = await this.hash(raw);
        const expiresAt = new Date(Date.now() + 1000 * 60 * 60);
        await this.prisma.passwordResetToken.create({
            data: { userId: user.id, tokenHash, expiresAt },
        });
        return { ok: true };
    }
    async resetPassword(input) {
        const tokens = await this.prisma.passwordResetToken.findMany({
            where: { usedAt: null, expiresAt: { gt: new Date() } },
        });
        for (const t of tokens) {
            const ok = await this.verifyHash(input.token, t.tokenHash);
            if (ok) {
                const password = await this.hash(input.newPassword);
                await this.prisma.$transaction([
                    this.prisma.user.update({
                        where: { id: t.userId },
                        data: { password },
                    }),
                    this.prisma.passwordResetToken.update({
                        where: { id: t.id },
                        data: { usedAt: new Date() },
                    }),
                ]);
                return { ok: true };
            }
        }
        throw new common_1.UnauthorizedException('Invalid or expired token');
    }
    async issueTokens(userId, role) {
        const accessToken = await this.jwt.signAsync({ sub: userId, role });
        const refreshToken = await this.jwt.signAsync({ sub: userId }, { secret: process.env.REFRESH_SECRET || 'dev-refresh', expiresIn: '7d' });
        return { accessToken, refreshToken };
    }
    async saveRefreshToken(userId, refreshToken) {
        const tokenHash = await this.hash(refreshToken);
        const payload = this.jwt.decode(refreshToken);
        const expiresAt = payload?.exp
            ? new Date(payload.exp * 1000)
            : new Date(Date.now() + 1000 * 60 * 60 * 24 * 7);
        await this.prisma.refreshToken.create({
            data: { userId, tokenHash, expiresAt },
        });
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService])
], AuthService);
function base64Url(buf) {
    return buf
        .toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/g, '');
}
//# sourceMappingURL=auth.service.js.map