import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

export enum RealtimeEvent {
  STOCK_UPDATED = 'stock:updated',
  MOVEMENT_CREATED = 'movement:created',
  ALERT_CREATED = 'alert:created',
  ALERT_RESOLVED = 'alert:resolved',
  DASHBOARD_REFRESH = 'dashboard:refresh',
  PRODUCT_UPDATED = 'product:updated',
}

@WebSocketGateway({
  cors: { origin: process.env.CORS_ORIGIN || 'http://localhost:5173', credentials: true },
  namespace: '/realtime',
})
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedClients = 0;

  handleConnection(_client: Socket) {
    this.connectedClients++;
  }

  handleDisconnect(_client: Socket) {
    this.connectedClients = Math.max(0, this.connectedClients - 1);
  }

  emit(event: RealtimeEvent, payload: unknown) {
    this.server?.emit(event, payload);
  }

  emitToRoom(room: string, event: RealtimeEvent, payload: unknown) {
    this.server?.to(room).emit(event, payload);
  }

  getConnectedCount(): number {
    return this.connectedClients;
  }
}
