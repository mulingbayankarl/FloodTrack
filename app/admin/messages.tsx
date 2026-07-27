import React, { useContext, useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../components/admin/theme';
import { AdminDataContext } from './_layout';
import adminApi from '../../services/adminApi';

interface DirectConversation {
  user_id: number;
  full_name: string;
  role: string;
  last_message: string;
  last_time: string;
  unread: number;
}

interface DirectMessage {
  id: number;
  sender_id: number;
  recipient_id: number;
  message: string;
  is_read: number;
  created_at: string;
  sender_name: string;
}

export default function AdminMessages() {
  const { user, responders, directConversations, loadData } = useContext(AdminDataContext);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [selectedUserName, setSelectedUserName] = useState('');
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [msgInput, setMsgInput] = useState('');
  const [sending, setSending] = useState(false);
  const [showNewMessage, setShowNewMessage] = useState(false);
  const [searchResponder, setSearchResponder] = useState('');
  const flatListRef = useRef<FlatList>(null);

  const loadMessages = useCallback(async (otherUserId: number) => {
    if (!user) return;
    const res = await adminApi.getDirectMessages(user.id, otherUserId);
    if (res.success && res.messages) setMessages(res.messages);
    await adminApi.markDirectRead(otherUserId, user.id);
  }, [user]);

  useEffect(() => {
    if (selectedUserId) loadMessages(selectedUserId);
  }, [selectedUserId, loadMessages]);

  const handleSend = async () => {
    if (!user || !selectedUserId || !msgInput.trim() || sending) return;
    const text = msgInput.trim();
    setMsgInput('');
    setSending(true);

    const res = await adminApi.sendDirectMessage(user.id, selectedUserId, text);
    if (res.success) {
      setMessages(prev => [...prev, {
        id: res.message_id || Date.now(),
        sender_id: user.id,
        recipient_id: selectedUserId,
        message: text,
        is_read: 0,
        created_at: new Date().toISOString(),
        sender_name: user.full_name,
      }]);
      loadData();
    }
    setSending(false);
  };

  const openConversation = (userId: number, name: string) => {
    setSelectedUserId(userId);
    setSelectedUserName(name);
    setShowNewMessage(false);
  };

  const filteredResponders = responders.filter((r: any) => {
    if (!searchResponder) return true;
    const q = searchResponder.toLowerCase();
    return (r.full_name || '').toLowerCase().includes(q) || (r.email || '').toLowerCase().includes(q);
  });

  const conversationResponders = directConversations.filter((c: DirectConversation) =>
    responders.some((r: any) => r.id === c.user_id)
  );

  const initials = (name: string) => name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();

  const sidebarContent = showNewMessage ? (
    <View style={s.newMsgPanel}>
      <View style={s.newMsgHeader}>
        <TouchableOpacity onPress={() => setShowNewMessage(false)} style={s.backBtn}>
          <Ionicons name="arrow-back" size={20} color={C.text} />
        </TouchableOpacity>
        <Text style={s.newMsgTitle}>New Message</Text>
      </View>
      <View style={s.searchBox}>
        <Ionicons name="search-outline" size={16} color={C.muted} />
        <TextInput
          style={s.searchInput}
          placeholder="Search responders..."
          value={searchResponder}
          onChangeText={setSearchResponder}
          placeholderTextColor={C.muted}
        />
      </View>
      <FlatList
        data={filteredResponders}
        keyExtractor={(r: any) => String(r.id)}
        showsVerticalScrollIndicator={false}
        renderItem={({ item: r }: any) => (
          <TouchableOpacity
            style={s.responderItem}
            onPress={() => openConversation(r.id, r.full_name)}
            activeOpacity={0.7}>
            <View style={[s.convAvatar, { backgroundColor: C.orange }]}>
              <Text style={s.convAvatarText}>{initials(r.full_name)}</Text>
            </View>
            <View style={s.convInfo}>
              <Text style={s.convName}>{r.full_name}</Text>
              <Text style={s.convRole}>{r.email}</Text>
            </View>
            <Ionicons name="chatbubble-outline" size={16} color={C.primary} />
          </TouchableOpacity>
        )}
      />
    </View>
  ) : (
    <View style={s.conversationList}>
      <View style={s.convHeader}>
        <Text style={s.convTitle}>Messages</Text>
        <TouchableOpacity
          style={s.newMsgBtn}
          onPress={() => { setShowNewMessage(true); setSearchResponder(''); }}
          activeOpacity={0.7}>
          <Ionicons name="create-outline" size={18} color="#fff" />
          <Text style={s.newMsgBtnText}>New</Text>
        </TouchableOpacity>
      </View>

      {conversationResponders.length === 0 ? (
        <View style={s.empty}>
          <View style={s.emptyIcon}>
            <Ionicons name="chatbubbles-outline" size={32} color={C.muted} />
          </View>
          <Text style={s.emptyTitle}>No conversations yet</Text>
          <Text style={s.emptySub}>Start a conversation with a responder</Text>
          <TouchableOpacity
            style={s.emptyBtn}
            onPress={() => { setShowNewMessage(true); setSearchResponder(''); }}
            activeOpacity={0.7}>
            <Ionicons name="add-circle-outline" size={18} color="#fff" />
            <Text style={s.emptyBtnText}>New Message</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={conversationResponders}
          keyExtractor={(c: DirectConversation) => String(c.user_id)}
          showsVerticalScrollIndicator={false}
          renderItem={({ item: c }: { item: DirectConversation }) => {
            const isActive = c.user_id === selectedUserId;
            return (
              <TouchableOpacity
                style={[s.convItem, isActive && s.convItemActive]}
                onPress={() => openConversation(c.user_id, c.full_name)}
                activeOpacity={0.7}>
                <View style={[s.convAvatar, { backgroundColor: isActive ? C.primary : C.orange }]}>
                  <Text style={[s.convAvatarText, { color: '#fff' }]}>{initials(c.full_name)}</Text>
                </View>
                <View style={s.convInfo}>
                  <View style={s.convTopRow}>
                    <Text style={[s.convName, isActive && { color: C.primary }]} numberOfLines={1}>{c.full_name}</Text>
                    <Text style={s.convTime}>{c.last_time ? new Date(c.last_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</Text>
                  </View>
                  <View style={s.convBottomRow}>
                    <Text style={s.convLastMsg} numberOfLines={1}>{c.last_message}</Text>
                    {c.unread > 0 && (
                      <View style={s.unreadBadge}>
                        <Text style={s.unreadText}>{c.unread}</Text>
                      </View>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );

  const chatContent = selectedUserId ? (
    <KeyboardAvoidingView style={s.chatPane} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={s.chatHeader}>
        <TouchableOpacity onPress={() => setSelectedUserId(null)} style={s.backBtnMobile}>
          <Ionicons name="arrow-back" size={20} color={C.text} />
        </TouchableOpacity>
        <View style={[s.chatAvatar, { backgroundColor: C.orange }]}>
          <Text style={s.chatAvatarText}>{initials(selectedUserName)}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.chatName}>{selectedUserName}</Text>
          <Text style={s.chatRole}>Responder</Text>
        </View>
      </View>

      <FlatList
        ref={flatListRef}
        style={s.messages}
        data={messages}
        keyExtractor={(m: DirectMessage) => String(m.id)}
        contentContainerStyle={{ padding: 20 }}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        renderItem={({ item: m }: { item: DirectMessage }) => {
          const isMine = m.sender_id === user?.id;
          return (
            <View style={[s.msg, isMine ? s.msgSent : s.msgRecv]}>
              <Text style={[s.msgText, isMine && { color: '#fff' }]}>{m.message}</Text>
              <Text style={[s.msgTime, isMine && { color: 'rgba(255,255,255,0.6)' }]}>
                {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={s.emptyChat}>
            <Ionicons name="chatbubbles-outline" size={40} color={C.muted} />
            <Text style={s.emptyChatText}>Start the conversation</Text>
          </View>
        }
      />

      <View style={s.inputBar}>
        <TextInput
          style={s.chatInput}
          placeholder="Type a message..."
          value={msgInput}
          onChangeText={setMsgInput}
          placeholderTextColor={C.muted}
          multiline
        />
        <TouchableOpacity
          style={[s.sendBtn, { opacity: msgInput.trim() && !sending ? 1 : 0.5 }]}
          onPress={handleSend}
          disabled={!msgInput.trim() || sending}
          activeOpacity={0.7}>
          <Ionicons name="send" size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  ) : (
    <View style={s.noChat}>
      <View style={s.noChatIcon}>
        <Ionicons name="chatbubbles-outline" size={48} color={C.muted} />
      </View>
      <Text style={s.noChatTitle}>Select a conversation</Text>
      <Text style={s.noChatSub}>Choose a responder from the list to start messaging</Text>
    </View>
  );

  return (
    <View style={s.container}>
      <View style={s.sidebar}>
        {sidebarContent}
      </View>
      <View style={s.chatArea}>
        {chatContent}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, flexDirection: 'row', gap: 0 },
  sidebar: { width: 360, backgroundColor: C.card, borderRadius: C.borderRadius.lg, overflow: 'hidden', ...C.shadowSm },
  chatArea: { flex: 1, marginLeft: 16 },

  conversationList: { flex: 1 },
  convHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: C.border },
  convTitle: { fontSize: 18, fontWeight: '700', color: C.text },
  newMsgBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: C.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: C.borderRadius.sm },
  newMsgBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },

  convItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.borderLight, gap: 14 },
  convItemActive: { backgroundColor: C.primaryBg },
  convAvatar: { width: 44, height: 44, borderRadius: C.borderRadius.md, justifyContent: 'center', alignItems: 'center' },
  convAvatarText: { fontSize: 15, fontWeight: '700', color: '#fff' },
  convInfo: { flex: 1 },
  convTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 },
  convBottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  convName: { fontSize: 14, fontWeight: '600', color: C.text, flex: 1 },
  convRole: { fontSize: 12, color: C.muted },
  convTime: { fontSize: 11, color: C.muted, marginLeft: 8 },
  convLastMsg: { fontSize: 13, color: C.sub, flex: 1 },
  unreadBadge: { backgroundColor: C.primary, borderRadius: 10, minWidth: 20, height: 20, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 6, marginLeft: 6 },
  unreadText: { color: '#fff', fontSize: 11, fontWeight: '700' },

  newMsgPanel: { flex: 1 },
  newMsgHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: C.border },
  newMsgTitle: { fontSize: 18, fontWeight: '700', color: C.text },
  backBtn: { width: 32, height: 32, borderRadius: C.borderRadius.sm, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center' },
  searchBox: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginTop: 12, marginBottom: 8, backgroundColor: C.bg, borderRadius: C.borderRadius.sm, paddingHorizontal: 12, height: 40, gap: 8 },
  searchInput: { flex: 1, fontSize: 13, color: C.text },
  responderItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.borderLight, gap: 14 },

  chatPane: { flex: 1, backgroundColor: C.card, borderRadius: C.borderRadius.lg, overflow: 'hidden', ...C.shadowSm },
  chatHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.card, padding: 16, borderBottomWidth: 1, borderBottomColor: C.border },
  backBtnMobile: { width: 36, height: 36, borderRadius: C.borderRadius.sm, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center' },
  chatAvatar: { width: 40, height: 40, borderRadius: C.borderRadius.sm, justifyContent: 'center', alignItems: 'center' },
  chatAvatarText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  chatName: { fontSize: 15, fontWeight: '600', color: C.text },
  chatRole: { fontSize: 12, color: C.muted },

  messages: { flex: 1 },
  msg: { maxWidth: '70%', padding: 14, borderRadius: 14, marginBottom: 10 },
  msgSent: { alignSelf: 'flex-end', backgroundColor: C.primary, borderBottomRightRadius: 4 },
  msgRecv: { alignSelf: 'flex-start', backgroundColor: C.bg, borderBottomLeftRadius: 4, borderWidth: 1, borderColor: C.border },
  msgText: { fontSize: 14, lineHeight: 20, color: C.text },
  msgTime: { fontSize: 11, marginTop: 6, color: C.muted },

  emptyChat: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40, gap: 8 },
  emptyChatText: { fontSize: 14, color: C.muted },

  inputBar: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, padding: 16, borderTopWidth: 1, borderTopColor: C.border, backgroundColor: C.card },
  chatInput: { flex: 1, minHeight: 44, maxHeight: 100, borderWidth: 1.5, borderColor: C.border, borderRadius: C.borderRadius.sm, paddingHorizontal: 16, paddingVertical: 10, fontSize: 14, color: C.text, backgroundColor: C.bg },
  sendBtn: { width: 44, height: 44, borderRadius: C.borderRadius.sm, backgroundColor: C.primary, justifyContent: 'center', alignItems: 'center' },

  noChat: { flex: 1, backgroundColor: C.card, borderRadius: C.borderRadius.lg, justifyContent: 'center', alignItems: 'center', ...C.shadowSm },
  noChatIcon: { width: 80, height: 80, borderRadius: 20, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  noChatTitle: { fontSize: 18, fontWeight: '700', color: C.text, marginBottom: 6 },
  noChatSub: { fontSize: 14, color: C.muted },

  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40, gap: 12 },
  emptyIcon: { width: 64, height: 64, borderRadius: 16, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center', marginBottom: 4 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: C.sub },
  emptySub: { fontSize: 13, color: C.muted, textAlign: 'center' },
  emptyBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: C.borderRadius.sm, marginTop: 8 },
  emptyBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
});
