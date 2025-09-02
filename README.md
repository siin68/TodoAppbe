# TdoApp Backend

Backend server cho ứng dụng TdoApp được xây dựng bằng Node.js và TypeScript.

## Cài đặt

```bash
npm install
```

## Chạy ứng dụng

### Development mode
```bash
npm run dev
```

### Production mode
```bash
npm run build
npm start
```

## Scripts có sẵn

- `npm run dev` - Chạy server ở chế độ development với nodemon
- `npm run build` - Build TypeScript thành JavaScript
- `npm start` - Chạy server production
- `npm run clean` - Xóa thư mục dist

## API Endpoints

- `GET /` - Trang chủ API
- `GET /health` - Health check endpoint

## Cấu trúc dự án

```
be/
├── src/
│   └── index.ts          # Entry point
├── dist/                 # Compiled JavaScript (sau khi build)
├── package.json
├── tsconfig.json
├── nodemon.json
└── .gitignore
```

## Environment Variables

Tạo file `.env` trong thư mục gốc với các biến môi trường cần thiết:

```
PORT=3000
NODE_ENV=development
```
