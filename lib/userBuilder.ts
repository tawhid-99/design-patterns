import { randomUUID } from "crypto";

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  pushToken?: string;
  age?: number;
  metadata?: Record<string, unknown>;
}

function createUniqueId(): string {
  return randomUUID?.() ?? `user-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

export class UserBuilder {
  private user: Partial<User> = {};

  constructor(firstName: string, lastName: string) {
    this.user.id = createUniqueId();
    this.user.firstName = firstName;
    this.user.lastName = lastName;
  }

  public withEmail(email: string): UserBuilder {
    this.user.email = email;
    return this;
  }

  public withPhone(phone: string): UserBuilder {
    this.user.phone = phone;
    return this;
  }

  public withPushToken(pushToken: string): UserBuilder {
    this.user.pushToken = pushToken;
    return this;
  }

  public withAge(age: number): UserBuilder {
    this.user.age = age;
    return this;
  }

  public withMetadata(metadata: Record<string, unknown>): UserBuilder {
    this.user.metadata = metadata;
    return this;
  }

  public build(): User {
    if (!this.user.id || !this.user.firstName || !this.user.lastName) {
      throw new Error("User must include id, firstName, and lastName.");
    }

    return this.user as User;
  }
}
