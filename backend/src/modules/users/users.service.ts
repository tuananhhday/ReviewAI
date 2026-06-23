import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { User, UserRole } from '../../database/entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(dto: CreateUserDto): Promise<Omit<User, 'passwordHash'>> {
    const existed = await this.userRepository.findOne({
      where: { email: dto.email },
    });

    if (existed) {
      throw new ConflictException('Email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = this.userRepository.create({
      organizationId: dto.organizationId ?? null,
      fullName: dto.fullName,
      email: dto.email,
      passwordHash,
      role: dto.role ?? UserRole.MANAGER,
      status: dto.status ?? 'active',
    });

    const saved = await this.userRepository.save(user);

    const safeUser = { ...saved };
    delete (safeUser as Partial<User>).passwordHash;
    return safeUser;
  }

  async findAll(): Promise<Omit<User, 'passwordHash'>[]> {
    const users = await this.userRepository.find({
      relations: {
        organization: true,
      },
      order: {
        id: 'DESC',
      },
    });

    return users.map((user) => {
      const safeUser = { ...user };
      delete (safeUser as Partial<User>).passwordHash;
      return safeUser;
    });
  }

  async findOne(id: string): Promise<Omit<User, 'passwordHash'>> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: {
        organization: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const safeUser = { ...user };
    delete (safeUser as Partial<User>).passwordHash;
    return safeUser;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email },
    });
  }

  async findByEmailIgnoreCase(email: string): Promise<User | null> {
    return this.userRepository
      .createQueryBuilder('user')
      .where('LOWER(user.email) = LOWER(:email)', { email: email.trim() })
      .getOne();
  }

  async updatePassword(userId: string, password: string): Promise<void> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.passwordHash = await bcrypt.hash(password, 10);
    await this.userRepository.save(user);
  }

  async update(
    id: string,
    dto: UpdateUserDto,
  ): Promise<Omit<User, 'passwordHash'>> {
    const user = await this.userRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.organizationId = dto.organizationId ?? user.organizationId;
    user.fullName = dto.fullName ?? user.fullName;
    user.email = dto.email ?? user.email;
    user.role = dto.role ?? user.role;
    user.status = dto.status ?? user.status;

    if (dto.password) {
      user.passwordHash = await bcrypt.hash(dto.password, 10);
    }

    try {
      const saved = await this.userRepository.save(user);
      const safeUser = { ...saved };
      delete (safeUser as Partial<User>).passwordHash;
      return safeUser;
    } catch (error) {
      const dbError = error as { code?: string };

      if (dbError.code === '23505') {
        throw new ConflictException('Email already exists');
      }

      throw error;
    }
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const user = await this.userRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.userRepository.remove(user);

    return { deleted: true };
  }
}
