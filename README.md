# Frontend

Aplicación Angular para gestión de incidencias que usa JWT y consume el backend FastAPI.

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Deploy

- Para Firebase Hosting:
  1. `npm install`
  2. Actualiza `frontend/src/assets/env.js` con la URL de tu backend de producción.
  3. `npm run build`
  4. `firebase login`
  5. `firebase use --add`
  6. `firebase deploy --only hosting`

- Para Cloud Run:
  1. `docker build -t gcr.io/PROJECT_ID/issue-tracker-frontend:latest .`
  2. `docker push gcr.io/PROJECT_ID/issue-tracker-frontend:latest`
  3. `gcloud run deploy issue-tracker-frontend --image gcr.io/PROJECT_ID/issue-tracker-frontend:latest --platform managed --region REGION --allow-unauthenticated`

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via a platform of your choice. To use this command, you need to first add a package that implements end-to-end testing capabilities.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.io/cli) page.
