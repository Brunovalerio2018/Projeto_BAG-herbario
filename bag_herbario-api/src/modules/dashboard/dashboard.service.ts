import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Injectable()
export class DashboardService {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async getSummary(user?: {
    id?: string;
    email?: string;
    username?: string;
    role?: string;
    name?: string;
  }) {
    const isAdmin = (user?.role || '').toUpperCase() === 'ADMIN';

    const countSafe = async (tableName: string) => {
      try {
        const rows = await this.dataSource.query(
          `SELECT COUNT(*)::int AS total FROM "${tableName}"`,
        );
        return rows?.[0]?.total ?? 0;
      } catch {
        return 0;
      }
    };

    const [plants, documents, photos, accessions, collects, researchers] =
      await Promise.all([
        countSafe('plants'),
        countSafe('documents'),
        countSafe('photos'),
        countSafe('accessions'),
        countSafe('collects'),
        countSafe('researchers'),
      ]);

    return {
      user: {
        id: user?.id ?? null,
        name: user?.name ?? null,
        username: user?.username ?? null,
        email: user?.email ?? null,
        role: user?.role ?? 'USER',
        scope: isAdmin ? 'GLOBAL_ADMIN' : 'RESTRICTED_USER',
      },
      kpis: {
        plantsRegistered: plants,
        documentsCataloged: documents,
        photosAndImages: photos,
        bagAccessions: accessions,
        collectEvents: collects,
        researchersCount: researchers,
      },
    };
  }
}