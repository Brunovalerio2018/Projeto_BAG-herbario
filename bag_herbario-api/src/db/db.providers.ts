import { DataSource } from "typeorm"
import { AppDataSource } from "./ormconfig"


export const databaseProviders = [
    {
        provide: 'DATABASE_CONNECTION',
        useFactory(): Promise<DataSource>{
            return AppDataSource.initialize()
        }
    }
]