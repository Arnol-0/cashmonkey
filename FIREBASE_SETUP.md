# 🔥 Guía de Configuración Firebase - CashMonkey

## ❌ Error Actual
```
CONFIGURATION_NOT_FOUND
Firebase: Error (auth/configuration-not-found)
```

## 🛠️ Solución Paso a Paso

### 1. Acceder a Firebase Console
- Ve a: https://console.firebase.google.com/
- Selecciona el proyecto: `cashmonkey-eb9df`

### 2. Configurar Authentication
1. **Habilitar Authentication:**
   - Menú lateral → **Authentication**
   - Si es primera vez → **"Get started"**

2. **Configurar Email/Password:**
   - Pestaña **"Sign-in method"**
   - Buscar **"Email/Password"**
   - Hacer clic para editar
   - ✅ **Habilitar** "Email/Password"
   - ❌ **NO habilitar** "Email link (passwordless sign-in)"
   - Clic en **"Save"**

### 3. Configurar Firestore Database
1. **Crear Base de Datos:**
   - Menú lateral → **"Firestore Database"**
   - **"Create database"**
   - Seleccionar **"Start in test mode"**
   - Ubicación: **us-central1** (recomendado)

2. **Configurar Reglas (Opcional):**
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if request.auth != null;
       }
     }
   }
   ```

### 4. Verificar Configuración del Proyecto
**Datos actuales en .env.local:**
```
VITE_FIREBASE_API_KEY=AIzaSyCM-nLRYxACZzm9-2OiUsSWbjN66laByNA
VITE_FIREBASE_AUTH_DOMAIN=cashmonkey-eb9df.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=cashmonkey-eb9df
```

### 5. Pasos Adicionales si el Error Persiste

#### Opción A: Verificar Project ID
1. En Firebase Console → **Project Settings** (⚙️)
2. Verificar que el **Project ID** sea exactamente: `cashmonkey-eb9df`

#### Opción B: Regenerar Configuración
1. Firebase Console → **Project Settings** → **General**
2. Scroll hasta **"Your apps"**
3. Seleccionar tu app web
4. Copiar la nueva configuración
5. Actualizar el archivo `.env.local`

#### Opción C: Crear Nueva App Web (si no existe)
1. Firebase Console → **Project Settings** → **General**
2. Scroll hasta **"Your apps"**
3. Clic en **"Add app"** → **Web** (</> icon)
4. Nombre: `CashMonkey`
5. ✅ **Habilitar** "Firebase Hosting"
6. Copiar la configuración generada

### 6. Reiniciar Servidor de Desarrollo
Después de hacer cambios:
```bash
# Detener servidor (Ctrl+C)
# Reiniciar
npm run dev
```

## 🎯 Resultado Esperado
Después de seguir estos pasos:
- ✅ Authentication habilitado
- ✅ Email/Password configurado
- ✅ Firestore Database creado
- ✅ Registro de admin funcionando

## 🆘 Si el Error Persiste
El problema más común es que **Authentication no está habilitado**. Asegúrate de:
1. Haber hecho clic en "Get started" en Authentication
2. Haber habilitado específicamente "Email/Password"
3. Haber guardado los cambios

## 📞 Contacto
Si sigues teniendo problemas, comparte:
1. Screenshot de Firebase Console → Authentication → Sign-in method
2. Screenshot de Firebase Console → Project Settings → General
3. El error exacto que aparece en la consola