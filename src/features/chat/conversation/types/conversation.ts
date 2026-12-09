export interface ApiConversationItem{
    name: string;
    type: 0|1;
    actionTime: string;
}

export interface CheckUserOnlineRequest {
    user: string;
}
export interface CheckUserOnlineResponse {
    status: boolean;
}

export interface RoomMember {
    id: number;
    name: string;
}

export interface CreateRoomRequest {
    name: string;
}

export interface CreateRoomResponse {
    name: string;
    user?: RoomMember[];
    userList?: RoomMember[];
}

export interface CheckUserExistRequest {
    user: string;
}

export interface CheckUserExistResponse {
    status: boolean;
}

export type RoomModalTab = "direct" | "group";
export type RoomModalMode = "direct" | "create" | "join";
export type JoinRoomRequest = CreateRoomRequest;
export type JoinRoomResponse = CreateRoomResponse;
export type OutRoomRequest = CreateRoomRequest;
export interface OutRoomResponse {
    mes?: string;
}

export type ConversationFilter = "all" | "direct" | "groups";
export const CONVERSATION_FILTERS: readonly ConversationFilter[] = ["all", "direct", "groups"];
export type SearchCheckStatus = "idle" | "checking" | "user_found" | "room_found" | "not_found";
export type QuickRoomActionMode = "join" | "create";

export interface ConversationTypeLabels {
    direct: string;
    group: string;
}

export interface ConversationItem {
    id: string;
    initials?: string;
    name: string;
    type: 0 | 1;
    senderPrefix?: string;
    lastMessage: string;
    time: string;
    unreadCount?: number;
    online?: boolean;
    isGroup?: boolean;
    variant?: "primary" | "default" | "pink";
}
