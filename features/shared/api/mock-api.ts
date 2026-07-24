import type { DashboardData } from "@/types/domain";
import { aiSuggestions, documents, messages, returns, statuses, tasks, users } from "./mock-data";

const latency = (ms = 180) => new Promise((resolve) => setTimeout(resolve, ms));

export const mockApi = {
  async getDashboard(): Promise<DashboardData> {
    await latency();
    return { currentUser: users[0], returns, tasks, suggestions: aiSuggestions, unreadMessages: 4 };
  },
  async getUsers() {
    await latency();
    return users;
  },
  async getDocuments() {
    await latency();
    return documents;
  },
  async getReturns() {
    await latency();
    return returns;
  },
  async getTasks() {
    await latency();
    return tasks;
  },
  async getMessages() {
    await latency();
    return messages;
  },
  async getAISuggestions() {
    await latency();
    return aiSuggestions;
  },
  async getStatuses() {
    await latency();
    return statuses;
  },
} as const;
