# Separate frontend / backend setup

Public website: **D:\kala-ka-kissa-main**. Backend + admin: **D:\kala-ka-kissa-backend**. Each has its own package.json, lockfile, node_modules, build output and commands. Backend credentials now live only in backend .env. Original admin sources and metadata are archived in outputs/private/backend-split-*.

## Start (two terminals)

Backend terminal:

```powershell
Set-Location 'D:\kala-ka-kissa-backend'
npm ci
npm run db:generate
npm run dev
```

Frontend terminal:

```powershell
Set-Location 'D:\kala-ka-kissa-main'
npm ci
npm run dev
```

Website localhost:5173; admin localhost:5174/admin/login; API localhost:3000/api. Built admin can also run from localhost:3000/admin/login after backend npm run build + npm start. npm run dev in frontend now starts only the public website. Backend/MySQL must run for dynamic data.

## ONE file to edit endpoints and addresses

**D:\kala-ka-kissa-backend\shared\apiEndpoints.js**.

Frontend dependency `@kala/api-contract` points to ../kala-ka-kissa-backend/shared. It is an actual local npm link, not a copied file. APP_CONFIG holds host/ports/prefix/mode; PUBLIC_ENDPOINTS and ADMIN_ENDPOINTS hold API path constants. Frontend providers/forms and backend routes use those same values. Edit existing AUTH_LOGIN value to rename login; change backendOrigin to change the local server/proxy address.

Frontend VITE_API_BASE_URL/API_PROXY_TARGET are optional deployment overrides. Empty local values use the shared configuration. Keep database/payment/JWT secrets out of frontend env. In production use shared package versions/tarballs if the two repositories are built on different machines; restart backend and rebuild/deploy both browser bundles for changes.

## Checks

```powershell
npm test
npm run build
npm run lint
```

Backend tests/coverage/migrations now run **from the backend folder**. Full route documentation is backend API_ENDPOINTS.md; setup and test guides are backend README.md and API_CONFIG_HI.md. To refresh the company endpoint list, backend npm run docs:api.

## artwise.com routing

Serve public dist for website pages. Reverse-proxy /api, /uploads, /admin-assets, /vendor and /admin to backend. Public/admin CSS/layout unchanged. Use HTTPS and production cookie/origin/payment callback settings in backend .env. For separate direct API host set apiMode='direct' and backendOrigin in the shared file; configure CORS/cookies/assets accordingly.
