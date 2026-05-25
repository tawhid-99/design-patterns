import { User } from "./userBuilder";
import { ExternalUserApi, LegacyExternalUser } from "./externalUserApi";

export interface TargetUserProvider {
  getUserById(id: string): Promise<User | null>;
  getAllUsers(): Promise<User[]>;
}

export class UserAdapter implements TargetUserProvider {
  private api: ExternalUserApi;

  constructor(api: ExternalUserApi) {
    this.api = api;
  }

  // Adapt legacy schema properties to target shape
  private adaptUser(legacy: LegacyExternalUser): User {
    return {
      id: legacy.uid,
      firstName: legacy.given_name,
      lastName: legacy.family_name,
      email: legacy.contact_details.email_addr || undefined,
      phone: legacy.contact_details.tel_num || undefined,
      age: legacy.years_old || undefined,
      metadata: {
        source: "legacy_system_adapter",
        importedAt: new Date().toISOString(),
      },
    };
  }

  public async getUserById(id: string): Promise<User | null> {
    const legacy = await this.api.fetchLegacyUser(id);
    if (!legacy) return null;
    return this.adaptUser(legacy);
  }

  public async getAllUsers(): Promise<User[]> {
    const legacyList = await this.api.fetchAllLegacyUsers();
    return legacyList.map((user) => this.adaptUser(user));
  }
}
