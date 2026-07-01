/**
 * NotificationService
 * 對應 Oracle Forms: ALERT_MESSAGE, ALERT_NOTE (Stdlib70)
 *
 * 訊息通知（系統內、Email、Log）
 */

export type AlertLevel = "info" | "warning" | "error" | "confirm";
export type AlertButton = "ok" | "ok_cancel" | "yes_no" | "yes_no_cancel";

export interface AlertRequest {
  message: string;
  level?: AlertLevel;
  buttons?: AlertButton;
  title?: string;
}

export interface AlertResponse {
  action: "ok" | "cancel" | "yes" | "no";
}

export interface NotificationLog {
  id: string;
  userId: string;
  message: string;
  level: AlertLevel;
  read: boolean;
  createdAt: string;
}

export class NotificationService {
  private logs: NotificationLog[] = [];

  async alert(req: AlertRequest): Promise<AlertResponse> {
    // ALERT_MESSAGE — 彈出提示，前端處理顯示
    console.log(`[ALERT] [${req.level ?? "info"}] ${req.message}`);
    return { action: "ok" };
  }

  async note(userId: string, message: string): Promise<void> {
    // ALERT_NOTE — 寫入通知記錄
    this.logs.push({
      id: crypto.randomUUID(),
      userId,
      message,
      level: "info",
      read: false,
      createdAt: new Date().toISOString(),
    });
  }

  async getNotifications(userId: string): Promise<NotificationLog[]> {
    return this.logs.filter((n) => n.userId === userId);
  }

  async markAsRead(notificationId: string): Promise<void> {
    const n = this.logs.find((n) => n.id === notificationId);
    if (n) n.read = true;
  }
}
