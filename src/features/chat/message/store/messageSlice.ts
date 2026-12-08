import {createSlice} from "@reduxjs/toolkit";
import type {
    PeopleConversation, RoomConversation
} from "@/features/chat/message/types.ts";

// 1 là room chat |
// 0 là people chat

// DỊNH DẠNG KIỂU MESSAGE STATE SẼ NHẬN LÀ DANH SÁCH CÁC DẠNG MESSGAE
type MessageState = {
    conversations: {
        [name: string]: PeopleConversation | RoomConversation
    };
};

// TẠO 1 MESSAGE STATE RỖNG
const initialState: MessageState = {
    conversations: {}
};

const messageSlice = createSlice({
    initialState: initialState,
    name: "message",
    reducers: {

        addPeopleMessages: (state, action) => {
            const {name, message} = action.payload;

            // NẾU NHƯ CHƯA CÓ CONVERSATION THÌ TẠO MỚI 1 CÁI
            if (!state.conversations[name]) {
                state.conversations[name] = {
                    type: 0,
                    messages: []
                };
            }

            // RỒI THÊM MSG ĐÓ VÀO CONVERSATION
            // PHẢI LÀ unshift chứ không thể là push do nếu push là nó push lên trên đầu
            // NHƯNG BÊN MessageList đang hiển thị ngược lại. DO ĐÓ PHẢI CHO NÓ VÀO CUỐI
            state.conversations[name].messages.unshift(message);
        },

        loadPeopleMessages: (state, action) => {
            const {name, messages, page} = action.payload;
            if (!state.conversations[name]) {
                state.conversations[name] = {
                    type: 0,
                    messages: []
                };
            }
            // console.log(action.payload)
            // neeus như chưa có thì to mới
            if (page === 1) {
                state.conversations[name] = {
                    type: 0,
                    messages,
                }
            } else {
                // nếu đã có trang 1 thì thực hiện thêm tiếp vao
                // truyền dữ liệu vào cuối mảng
                state.conversations[name].messages.push(...messages);
            }
        },

        loadRoomMessages: (state, action) => {
            const {name, user, messages, page} = action.payload
            if (!state.conversations[name]) {
                state.conversations[name] = {
                    type: 1,
                    name,
                    user,
                    messages: []
                };
            }
            // console.log("payload",action.payload)
            // neeus như chưa có thì to mới
            if (page === 1) {
                state.conversations[name] = {
                    type: 1,
                    name,
                    user,
                    messages
                }
            } else {
                // nếu đã có trang 1 thì thực hiện thêm tiếp vao
                state.conversations[name].messages.push(...messages);
            }
        },

        addRoomMessages: (state, action) => {
            const {name, message} = action.payload;
            if (!state.conversations[name]) {
                state.conversations[name] = {
                    type: 0,
                    messages: []
                }
            }
            state.conversations[name].messages.unshift(message)
        },
    }
});

export const {loadPeopleMessages, loadRoomMessages, addRoomMessages, addPeopleMessages} = messageSlice.actions;

export default messageSlice.reducer