export interface LegacyExternalUser {
  uid: string;
  given_name: string;
  family_name: string;
  contact_details: {
    email_addr?: string;
    tel_num?: string;
  };
  years_old?: number;
}

export class ExternalUserApi {
  private mockDb: Record<string, LegacyExternalUser> = {
    "ext-101": {
      uid: "ext-101",
      given_name: "John",
      family_name: "Smith",
      contact_details: {
        email_addr: "john.smith@legacy-db.org",
        tel_num: "+18005550199",
      },
      years_old: 42,
    },
    "ext-102": {
      uid: "ext-102",
      given_name: "Maria",
      family_name: "Garcia",
      contact_details: {
        email_addr: "m.garcia@legacy-enterprise.com",
      },
      years_old: 29,
    },
    "ext-103": {
      uid: "ext-103",
      given_name: "Tariq",
      family_name: "Al-Mansoor",
      contact_details: {
        tel_num: "+97140012345",
      },
      years_old: 35,
    },
  };

  public async fetchLegacyUser(id: string): Promise<LegacyExternalUser | null> {
    // Simulate REST network latency
    await new Promise((resolve) => setTimeout(resolve, 300));
    return this.mockDb[id] || null;
  }

  public async fetchAllLegacyUsers(): Promise<LegacyExternalUser[]> {
    await new Promise((resolve) => setTimeout(resolve, 150));
    return Object.values(this.mockDb);
  }
}
