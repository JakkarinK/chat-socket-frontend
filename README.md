# Chat Socket — Frontend

หน้าเว็บของแอปแชทแบบ realtime สร้างด้วย Vite + React + shadcn/ui เชื่อมต่อ backend ผ่าน REST API และ Socket.io

Backend: https://github.com/JakkarinK/chat-socket-backend

## Tech stack

| ส่วน | Package |
|---|---|
| Build tool | Vite 8 + @vitejs/plugin-react |
| UI | React 19 + TypeScript 7 |
| Components | shadcn/ui (Radix) + lucide-react |
| Styling | Tailwind CSS 4 |
| Routing | react-router 8 |
| Form | react-hook-form + zod |
| Theme / Toast | next-themes + sonner |
| Realtime | socket.io-client 4.8 |
| Lint | oxlint |
| Package manager | Yarn 4.19 (เก็บไว้ใน `.yarn/releases`) |

## ฟีเจอร์

- สมัครสมาชิก / เข้าสู่ระบบ
- รายการห้องใน sidebar และสร้างห้องใหม่ (ห้องใหม่ขึ้นให้ทุกคนทันที)
- ส่ง/รับข้อความแบบ realtime พร้อมแสดงผลแบบ optimistic ถ้าส่งไม่สำเร็จจะมีปุ่ม "ลองใหม่" / "ลบ"
- เลื่อนขึ้นบนสุดเพื่อโหลดข้อความเก่า โดยตำแหน่งที่ดูอยู่ไม่กระโดด
- สถานะ online และ "กำลังพิมพ์..."
- เชื่อมต่อใหม่อัตโนมัติ และดึงข้อความที่พลาดไประหว่างหลุด
- ธีมสว่าง/มืด/ตามระบบ
- ผูกบัญชี Odoo ของตัวเอง (ใช้ได้เมื่อ backend เปิด Odoo sync)

## เริ่มต้นใช้งาน

**สิ่งที่ต้องมี:** Node.js 26.13.1 ขึ้นไป, Yarn (global 1.x ก็ได้ จะเรียก Yarn 4 ในโปรเจกต์ให้เอง) และ [backend](https://github.com/JakkarinK/chat-socket-backend) ที่รันอยู่

```bash
git clone https://github.com/JakkarinK/chat-socket-frontend.git
cd chat-socket-frontend
yarn install
cp .env.example .env
yarn dev               # http://localhost:5173
```

### Environment variables

| ตัวแปร | ค่าเริ่มต้น |
|---|---|
| `VITE_API_URL` | `http://localhost:4000` |
| `VITE_SOCKET_URL` | `http://localhost:4000` |

ค่าเหล่านี้จะถูก bundle ไปอยู่ใน browser ห้ามใส่ข้อมูลลับ และต้องตั้ง `CORS_ORIGIN` ฝั่ง backend ให้มี origin ของหน้าเว็บนี้ด้วย

## Scripts

| คำสั่ง | หน้าที่ |
|---|---|
| `yarn dev` | Vite dev server ที่ http://localhost:5173 |
| `yarn typecheck` | ตรวจ type |
| `yarn lint` | oxlint |
| `yarn build` | typecheck + build ไปที่ `dist/` |
| `yarn preview` | เปิดผล build |

## หน้าจอ

| Route | หน้าที่ |
|---|---|
| `/login`, `/register` | เข้าสู่ระบบ / สมัครสมาชิก (เข้าได้เฉพาะตอนยังไม่ login) |
| `/chat` | layout หลัก: sidebar รายการห้อง, ปุ่มสร้างห้อง, เมนูผู้ใช้ |
| `/chat/:roomId` | หน้าแชท: ข้อความ, ช่องพิมพ์, กำลังพิมพ์, ผู้ใช้ที่ online |

## โครงสร้างโฟลเดอร์

```
src/
├─ main.tsx             # ThemeProvider → TooltipProvider → AuthProvider → App + Toaster
├─ App.tsx              # router + guard (RequireAuth / GuestOnly)
├─ index.css            # Tailwind + theme ของ shadcn
├─ pages/               # LoginPage, RegisterPage, ChatLayout, ChatIndexPage, ChatRoomPage
├─ components/
│  ├─ ui/               # component จาก shadcn CLI (ไม่แก้ตรงนี้)
│  ├─ auth/             # guards, FormInput, AuthCard
│  └─ chat/             # RoomSidebar, CreateRoomDialog, MessageList, MessageInput, OdooLinkDialog, ...
├─ hooks/               # use-room-messages, use-typing, use-mobile
├─ lib/                 # api (fetch + JWT), socket, schemas (zod), format, utils
├─ providers/           # AuthProvider, SocketProvider
└─ shared/events.ts     # type ของ DTO + socket event (คัดลอกมาจาก backend ต้องตรงกันเสมอ)
```

## การทำงานที่ควรรู้

- token เก็บใน `localStorage` (`chat-socket:token`) ตอนเปิดหน้าใหม่จะเรียก `/api/auth/me` เพื่อตรวจ ถ้าได้ 401 จะ logout เอง
- `SocketProvider` เชื่อมต่อเฉพาะตอน login แล้ว และ disconnect ทันทีเมื่อ logout
- Enter = ส่ง, Shift+Enter = ขึ้นบรรทัดใหม่
- ถ้าแก้ event หรือ DTO ใน `src/shared/events.ts` ต้องแก้ให้ตรงกับ backend ด้วย
- ทดสอบ realtime โดยเปิด 2 browser (หรือหน้าต่างปกติ + incognito) แล้ว login คนละ user เพราะแท็บในหน้าต่างเดียวกันใช้ token เดียวกัน
- component ใน `src/components/ui/` มาจาก shadcn ถ้าจะปรับหน้าตาเฉพาะจุดให้ครอบไว้ใน `components/chat/` แทน (oxlint ข้ามโฟลเดอร์ `ui/` ไว้แล้ว)
