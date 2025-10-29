"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChamasController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const chamas_service_1 = require("./chamas.service");
class CreateChamaDto {
    name;
    description;
}
class CreateTransactionDto {
    type;
    amount;
    notes;
}
let ChamasController = class ChamasController {
    chamas;
    constructor(chamas) {
        this.chamas = chamas;
    }
    list(req) {
        return this.chamas.listForUser(req.user.userId);
    }
    create(req, dto) {
        return this.chamas.createChama(req.user.userId, dto);
    }
    getById(id, req) {
        return this.chamas.getChama(req.user.userId, id);
    }
    createTransaction(id, req, dto) {
        return this.chamas.createTransaction(req.user.userId, id, dto);
    }
};
exports.ChamasController = ChamasController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ChamasController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, CreateChamaDto]),
    __metadata("design:returntype", void 0)
], ChamasController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ChamasController.prototype, "getById", null);
__decorate([
    (0, common_1.Post)(':id/transactions'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, CreateTransactionDto]),
    __metadata("design:returntype", void 0)
], ChamasController.prototype, "createTransaction", null);
exports.ChamasController = ChamasController = __decorate([
    (0, swagger_1.ApiTags)('chamas'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)('chamas'),
    __metadata("design:paramtypes", [chamas_service_1.ChamasService])
], ChamasController);
//# sourceMappingURL=chamas.controller.js.map