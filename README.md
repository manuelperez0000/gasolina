# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js

## Instrucciones PWA

### Instalación

1. Publica la aplicación en HTTPS. PWA no puede instalarse de forma fiable desde HTTP salvo `localhost` para pruebas.
2. Abre `/login` en Chrome/Edge o en el navegador móvil compatible.
3. Pulsa **Instalar en el teléfono**.
4. En Android/Chrome, acepta el cuadro de instalación del navegador.
5. En iPhone/iPad con Safari, pulsa **Compartir** y después **Agregar a pantalla de inicio**.

### Desarrollo y despliegue

```bash
npm install
npm run dev
npm run build
npm run preview
```

El archivo de compilación PWA se genera en `dist/` y debe servirse mediante HTTPS. Vercel sirve HTTPS automáticamente. Si el dominio ya está configurado en Vercel, despliega `dist/` o realiza un nuevo despliegue de la rama.

### Cambios pendientes fuera de este proyecto

No se requiere ningún cambio en Firebase para que la aplicación pueda instalarse como PWA:

- Firebase Authentication, Firestore y las reglas actuales no necesitan modificarse para el manifiesto o el Service Worker.
- No se deben agregar dominios de instalación a Firebase Authentication únicamente por PWA; agrega dominios nuevos a Firebase Authentication solo si también se usan como orígenes de inicio de sesión OAuth/redirect.
- La PWA puede mostrar el diseño y los recursos precargados sin conexión, pero las operaciones de Firebase requieren conexión a Internet. Para operar con datos de Firestore sin conexión, un administrador debe habilitar persistencia offline de Firestore en el código/configuración y probarla por dispositivo/navegador; no se ha activado como parte de esta solicitud.

### Firebase: acciones recomendadas si se habilita offline

Si se quiere soporte offline de datos (no solo apertura de la interfaz), realizar y probar lo siguiente:

1. Revisar si el SDK/Firestore permite persistencia offline en el navegador objetivo.
2. Activar `enableIndexedDbPersistence` o la API equivalente de persistencia, preferiblemente una sola vez al iniciar Firebase/Firestore.
3. Considerar su comportamiento con múltiples pestañas y manejar el error correspondiente.
4. Confirmar que las reglas de Firestore siguen autorizando cada operación y que no se relajan para lograr modo offline.
5. Documentar qué registros pueden quedar pendientes y cómo se resuelven conflictos al recuperar conexión.

Estas acciones no se pueden completar desde este repositorio sin requisitos adicionales de comportamiento, ni deben hacerse sin que un administrador valide el uso offline esperado.js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
