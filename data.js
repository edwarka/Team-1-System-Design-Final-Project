// data.js — the simulated backend.
//
// Every read and write in the app goes through this file.
// - One function per API endpoint the app uses.
// - Sample data comes from data/<entity>.json, using the app's field names
//   exactly as designed.
// - Changes are saved in the browser (localStorage), so they survive a reload.
//
// When you add a real backend, replace the body of each function with a call
// to it. Nothing else in the app should need to change.

// Change this to your app's name. GitHub Pages sites from the same account
// share browser storage, so each app needs its own prefix.
const APP_ID = 'vehicle-maintenance-tracker';
const SNAPSHOT_KEY = 'team1-vmt-data-v1';
const SESSION_KEY = 'team1-vmt-session-v1';
export const DEMO_CAR_ID = '00000000-0000-4000-8000-000000000002';
const PASSWORD_HASH_ITERATIONS = 100000;
const PASSWORD_HASH_SALT = 'team1-vmt-demo-salt-v1';
const DUPLICATE_PHONE_MESSAGE = 'This phone number is already registered. Sign in instead.';
const INVALID_PHONE_MESSAGE = 'Please enter a 10-digit phone number.';
const SHORT_PASSWORD_MESSAGE = 'Your password needs at least 8 characters.';
const INVALID_CREDENTIALS_MESSAGE = "That didn't match an account. Check your phone number and password and try again.";
const STORAGE_FAILURE_MESSAGE = "We couldn't save that change. Your information is still here. Please try again.";
const ENTITY_NAMES = ['Driver', 'Car', 'MaintenanceSchedule', 'MaintenanceCompletion', 'PasswordReset'];
const ENTITY_FILES = {
  Driver: 'drivers',
  Car: 'cars',
  MaintenanceSchedule: 'maintenance-schedules',
  MaintenanceCompletion: 'maintenance-completions',
  PasswordReset: 'password-resets',
};
function toEntityName(entity) {
  return Object.fromEntries(Object.entries(ENTITY_FILES).map(([name, file]) => [file, name]))[entity] || entity;
}

// Read an entity's rows: saved changes first, otherwise the sample JSON file.
async function loadEntity(entity) {
  const snapshotText = localStorage.getItem(SNAPSHOT_KEY);
  if (snapshotText !== null) {
    let snapshot;
    try {
      snapshot = JSON.parse(snapshotText);
    } catch (error) {
      throw new Error(`Saved application data is not valid JSON: ${error.message}`);
    }
    const entityName = toEntityName(entity);
    if (!snapshot[entityName] || !Array.isArray(snapshot[entityName])) {
      throw new Error(`Saved application data must contain an array named ${entityName}.`);
    }
    return snapshot[entityName];
  }

  const saved = localStorage.getItem(`${APP_ID}:${entity}`);
  if (saved !== null) {
    let rows;
    try {
      rows = JSON.parse(saved);
    } catch (error) {
      throw new Error(`Saved ${entity} data is not valid JSON: ${error.message}`);
    }
    if (!Array.isArray(rows)) {
      throw new Error(`Saved ${entity} data must be an array.`);
    }
    return rows;
  }

  if (entity === 'password-resets') {
    return [];
  }

  const response = await fetch(`data/${entity}.json`);
  if (!response.ok) {
    throw new Error(`Could not load data/${entity}.json`);
  }
  const rows = await response.json();
  if (!Array.isArray(rows)) {
    throw new Error(`Seed data/${entity}.json must contain an array.`);
  }
  return rows;
}

// Save an entity's rows to the browser.
async function saveEntity(entity, rows) {
  const entityName = toEntityName(entity);
  const candidate = {};
  for (const name of ENTITY_NAMES) {
    const fileName = ENTITY_FILES[name];
    candidate[name] = name === entityName
      ? rows
      : await loadEntity(fileName);
  }

  try {
    localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(candidate));
  } catch (error) {
    const failure = new Error(STORAGE_FAILURE_MESSAGE);
    failure.status = 400;
    failure.code = 'STORAGE_WRITE_FAILED';
    throw failure;
  }
}

function normalizePhone(phone) {
  return typeof phone === 'string' ? phone.replace(/[\s().-]/g, '') : '';
}

function matchesVehicleSchedule(schedule, car) {
  return schedule.make.trim().toLowerCase() === car.make.trim().toLowerCase()
    && schedule.model.trim().toLowerCase() === car.model.trim().toLowerCase()
    && schedule.year === car.year;
}

function createApiError(message, status, field) {
  const error = new Error(message);
  error.status = status;
  error.field = field;
  return error;
}

function bytesToBase64(bytes) {
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

async function hashPassword(password) {
  const encoder = new TextEncoder();
  const salt = encoder.encode(PASSWORD_HASH_SALT);
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const derivedBits = await crypto.subtle.deriveBits({
    name: 'PBKDF2',
    salt,
    iterations: PASSWORD_HASH_ITERATIONS,
    hash: 'SHA-256',
  }, key, 256);

  return `pbkdf2-sha256$${PASSWORD_HASH_ITERATIONS}$${bytesToBase64(salt)}$${bytesToBase64(new Uint8Array(derivedBits))}`;
}

// GET /v1/items
export async function getItems() {
  return loadEntity('items');
}

// GET /v1/items/{id} — returns null when not found (404).
export async function getItem(id) {
  const items = await loadEntity('items');
  return items.find((item) => item.id === id) || null;
}

// POST /drivers
export async function createDriver(fields) {
  const phone = normalizePhone(fields && fields.phone);
  if (!/^\d{10}$/.test(phone)) {
    throw createApiError(INVALID_PHONE_MESSAGE, 400, 'phone');
  }

  const password = fields && fields.password;
  if (typeof password !== 'string' || Array.from(password).length < 8) {
    throw createApiError(SHORT_PASSWORD_MESSAGE, 400, 'password');
  }

  const drivers = await loadEntity('drivers');
  if (drivers.some((driver) => normalizePhone(driver.phone) === phone)) {
    throw createApiError(DUPLICATE_PHONE_MESSAGE, 409, 'phone');
  }

  const driver = {
    id: crypto.randomUUID(),
    phone,
    password_hash: await hashPassword(password),
    reminders_enabled: true,
    created_at: new Date().toISOString(),
  };
  drivers.push(driver);
  await saveEntity('drivers', drivers);

  return {
    id: driver.id,
    phone: driver.phone,
  };
}

// POST /sessions
export async function createSession(fields) {
  const phone = normalizePhone(fields && fields.phone);
  const password = fields && fields.password;
  if (!/^\d{10}$/.test(phone) || typeof password !== 'string') {
    throw createApiError(INVALID_CREDENTIALS_MESSAGE, 401);
  }

  const drivers = await loadEntity('drivers');
  const driver = drivers.find((row) => normalizePhone(row.phone) === phone);
  if (!driver || driver.password_hash !== await hashPassword(password)) {
    throw createApiError(INVALID_CREDENTIALS_MESSAGE, 401);
  }

  return {
    token: crypto.randomUUID(),
    driver_id: driver.id,
  };
}

export function readSession() {
  const raw = sessionStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    const session = JSON.parse(raw);
    if (!session
      || typeof session.token !== 'string'
      || typeof session.driver_id !== 'string') {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    sessionStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function storeSession(session) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify({
    token: session.token,
    driver_id: session.driver_id,
  }));
}

export function signOut() {
  sessionStorage.removeItem(SESSION_KEY);
}

export async function getSessionDriver() {
  const session = readSession();
  if (!session) return null;
  const drivers = await loadEntity('drivers');
  return drivers.find((driver) => driver.id === session.driver_id) || null;
}

export async function getOwnedCar() {
  const driver = await getSessionDriver();
  if (!driver) return null;
  const cars = await loadEntity('cars');
  return cars.find((car) => car.driver_id === driver.id) || null;
}

// POST /cars
export async function createCar(fields) {
  const driver = await getSessionDriver();
  if (!driver) throw createApiError('Please sign in again.', 401);

  const make = typeof fields?.make === 'string' ? fields.make.trim() : '';
  const model = typeof fields?.model === 'string' ? fields.model.trim() : '';
  const year = fields?.year;
  const mileage = fields?.mileage;

  if (!make) throw createApiError("Please enter the car's make.", 400, 'make');
  if (!model) throw createApiError("Please enter the car's model.", 400, 'model');
  if (year === '' || year === null || year === undefined
    || !/^\\d+$/.test(String(year))) {
    throw createApiError("Please enter the car's year.", 400, 'year');
  }
  const yearNumber = Number(year);
  const nextYear = new Date().getFullYear() + 1;
  if (yearNumber < 1990 || yearNumber > nextYear) {
    throw createApiError(`Please enter a year between 1990 and ${nextYear}.`, 400, 'year');
  }
  if (mileage === '' || mileage === null || mileage === undefined
    || !/^\\d+$/.test(String(mileage))) {
    throw createApiError("Please enter a whole number for mileage.", 400, 'mileage');
  }
  const mileageNumber = Number(mileage);
  if (!Number.isSafeInteger(mileageNumber) || mileageNumber < 0) {
    throw createApiError('Mileage must be a non-negative whole number.', 400, 'mileage');
  }

  const cars = await loadEntity('cars');
  if (cars.some((car) => car.driver_id === driver.id)) {
    throw createApiError('You already have a saved car. Use My car to update it.', 409, 'car');
  }

  const car = {
    id: crypto.randomUUID(),
    driver_id: driver.id,
    make,
    model,
    year: yearNumber,
    mileage: mileageNumber,
    initial_mileage: mileageNumber,
  };
  cars.push(car);
  await saveEntity('cars', cars);
  return car;
}

// GET /cars/:id/upcoming-maintenance
export async function getUpcomingMaintenance(carId) {
  const ownedCar = await getOwnedCar();
  if (!ownedCar) {
    const error = new Error('Please sign in and save a car.');
    error.status = 401;
    throw error;
  }
  if (ownedCar.id !== carId) {
    const error = new Error('The requested vehicle was not found.');
    error.status = 404;
    error.code = 'CAR_NOT_FOUND';
    throw error;
  }

  const [cars, schedules, completions] = await Promise.all([
    loadEntity('cars'),
    loadEntity('maintenance-schedules'),
    loadEntity('maintenance-completions'),
  ]);
  const car = cars.find((row) => row.id === carId);
  const matchingSchedules = car
    ? schedules.filter((row) => matchesVehicleSchedule(row, car))
    : [];

  if (!car || matchingSchedules.length === 0) {
    const body = {
      error: {
        code: 'CAR_NOT_FOUND',
        message: 'The requested vehicle was not found.',
      },
    };
    const error = new Error(body.error.message);
    error.status = 404;
    error.code = body.error.code;
    error.response = body;
    throw error;
  }

  const items = matchingSchedules.map((schedule) => {
    const taskCompletions = completions.filter((completion) => (
      completion.car_id === car.id && completion.schedule_id === schedule.id
    ));
    const latestCompletion = taskCompletions.reduce((latest, completion) => {
      if (!latest
        || completion.completed_date > latest.completed_date
        || (completion.completed_date === latest.completed_date
          && completion.completed_mileage > latest.completed_mileage)) {
        return completion;
      }
      return latest;
    }, null);
    const baselineMileage = latestCompletion
      ? latestCompletion.completed_mileage
      : car.initial_mileage;

    return {
      maintenance_id: schedule.id,
      service_name: schedule.task_name,
      due_date: null,
      due_mileage: baselineMileage + schedule.interval_miles,
      status: 'upcoming',
    };
  });

  items.sort((first, second) => first.due_mileage - second.due_mileage);

  return {
    data: {
      car_id: car.id,
      items,
    },
  };
}

export async function getMaintenanceTask(taskId) {
  const car = await getOwnedCar();
  if (!car) throw createApiError('Please sign in and save a car.', 401);

  const schedules = await loadEntity('maintenance-schedules');
  const schedule = schedules.find((row) => row.id === taskId);
  if (!schedule || !matchesVehicleSchedule(schedule, car)) {
    throw createApiError('The requested maintenance task was not found.', 404);
  }

  const upcoming = await getUpcomingMaintenance(car.id);
  const item = upcoming.data.items.find((row) => row.maintenance_id === taskId);
  return {
    task_name: schedule.task_name,
    explanation: schedule.explanation,
    due_date: item?.due_date ?? null,
    due_mileage: item?.due_mileage ?? null,
  };
}

// POST /cars/:id/completions
export async function createCompletion(carId, fields) {
  const car = await getOwnedCar();
  if (!car || car.id !== carId) {
    throw createApiError('The requested vehicle was not found.', 404);
  }

  const scheduleId = fields?.schedule_id;
  const completedDate = fields?.completed_date;
  const completedMileage = fields?.completed_mileage;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(completedDate || '')) {
    throw createApiError('Please enter a valid date.', 400, 'completed_date');
  }
  const deviceToday = new Date();
  const today = [
    deviceToday.getFullYear(),
    String(deviceToday.getMonth() + 1).padStart(2, '0'),
    String(deviceToday.getDate()).padStart(2, '0'),
  ].join('-');
  if (completedDate > today) {
    throw createApiError("The date can't be in the future.", 400, 'completed_date');
  }
  if (completedMileage === '' || completedMileage === null || completedMileage === undefined
    || !/^\d+$/.test(String(completedMileage))) {
    throw createApiError('Please enter a whole number for mileage.', 400, 'completed_mileage');
  }
  const mileageNumber = Number(completedMileage);
  if (!Number.isSafeInteger(mileageNumber) || mileageNumber < 0) {
    throw createApiError('Mileage must be a non-negative whole number.', 400, 'completed_mileage');
  }
  if (completedDate === today && mileageNumber < car.mileage) {
    throw createApiError("Mileage can't be lower than your last entry.", 400, 'completed_mileage');
  }

  const [schedules, completions, cars] = await Promise.all([
    loadEntity('maintenance-schedules'),
    loadEntity('maintenance-completions'),
    loadEntity('cars'),
  ]);
  const schedule = schedules.find((row) => row.id === scheduleId);
  if (!schedule || !matchesVehicleSchedule(schedule, car)) {
    throw createApiError('The requested maintenance task was not found.', 404);
  }

  const completion = {
    id: crypto.randomUUID(),
    car_id: car.id,
    schedule_id: schedule.id,
    completed_date: completedDate,
    completed_mileage: mileageNumber,
  };
  completions.push(completion);

  const updatedCar = {
    ...car,
    mileage: mileageNumber > car.mileage ? mileageNumber : car.mileage,
  };
  const updatedCars = cars.map((row) => row.id === car.id ? updatedCar : row);

  const snapshotText = localStorage.getItem(SNAPSHOT_KEY);
  const candidate = snapshotText ? JSON.parse(snapshotText) : null;
  if (candidate) {
    candidate.MaintenanceCompletion = completions;
    candidate.Car = updatedCars;
  } else {
    const snapshot = {
      Driver: await loadEntity('drivers'),
      Car: updatedCars,
      MaintenanceSchedule: schedules,
      MaintenanceCompletion: completions,
      PasswordReset: await loadEntity('password-resets'),
    };
    try {
      localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshot));
    } catch {
      throw createApiError(STORAGE_FAILURE_MESSAGE, 400);
    }
  }

  if (candidate) {
    try {
      localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(candidate));
    } catch {
      throw createApiError(STORAGE_FAILURE_MESSAGE, 400);
    }
  }

  const nextDueMileage = mileageNumber + schedule.interval_miles;
  return {
    completion,
    car: updatedCar,
    next_due: {
      due_date: null,
      due_mileage: nextDueMileage,
    },
  };
}

// PATCH /cars/:id/mileage
export async function updateCarMileage(carId, mileage) {
  const car = await getOwnedCar();
  if (!car || car.id !== carId) throw createApiError('The requested vehicle was not found.', 404);
  if (!/^\\d+$/.test(String(mileage))) {
    throw createApiError('Please enter a whole number for mileage.', 400, 'mileage');
  }
  const mileageNumber = Number(mileage);
  if (!Number.isSafeInteger(mileageNumber) || mileageNumber < 0) {
    throw createApiError('Mileage must be a non-negative whole number.', 400, 'mileage');
  }
  if (mileageNumber < car.mileage) {
    throw createApiError("Mileage can't be lower than your last entry.", 400, 'mileage');
  }
  const cars = await loadEntity('cars');
  const updatedCars = cars.map((row) => row.id === car.id ? { ...row, mileage: mileageNumber } : row);

  const snapshotText = localStorage.getItem(SNAPSHOT_KEY);
  if (snapshotText) {
    const candidate = JSON.parse(snapshotText);
    candidate.Car = updatedCars;
    localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(candidate));
  } else {
    const candidate = {
      Driver: await loadEntity('drivers'),
      Car: updatedCars,
      MaintenanceSchedule: await loadEntity('maintenance-schedules'),
      MaintenanceCompletion: await loadEntity('maintenance-completions'),
      PasswordReset: await loadEntity('password-resets'),
    };
    localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(candidate));
  }

  const drivers = await loadEntity('drivers');
  const driver = await getSessionDriver();
  const driverRow = driver ? drivers.find((row) => row.id === driver.id) : null;
  if (driverRow?.reminders_enabled && typeof driverRow.email === 'string'
    && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(driverRow.email)) {
    const [schedules, completions] = await Promise.all([
      loadEntity('maintenance-schedules'),
      loadEntity('maintenance-completions'),
    ]);
    const newlyDue = schedules
      .filter((schedule) => matchesVehicleSchedule(schedule, car))
      .filter((schedule) => {
        const matching = completions.filter((completion) => (
          completion.car_id === car.id && completion.schedule_id === schedule.id
        ));
        const latest = matching.reduce((result, completion) => {
          if (!result
            || completion.completed_date > result.completed_date
            || (completion.completed_date === result.completed_date
              && completion.completed_mileage > result.completed_mileage)) return completion;
          return result;
        }, null);
        const baseline = latest ? latest.completed_mileage : car.initial_mileage;
        const dueMileage = baseline + schedule.interval_miles;
        return car.mileage < dueMileage && mileageNumber >= dueMileage;
      });
    if (newlyDue.length) {
      const logKey = 'team1-vmt-reminder-log-v1';
      const existing = JSON.parse(localStorage.getItem(logKey) || '[]');
      const entries = newlyDue.map((schedule) => ({
        id: crypto.randomUUID(),
        driver_id: driverRow.id,
        task_name: schedule.task_name,
        email: driverRow.email,
        created_at: new Date().toISOString(),
        simulated: true,
      }));
      localStorage.setItem(logKey, JSON.stringify([...existing, ...entries]));
    }
  }
  return { ...car, mileage: mileageNumber };
}

// GET /cars/:id/completions
export async function getCompletionHistory(carId) {
  const car = await getOwnedCar();
  if (!car || car.id !== carId) throw createApiError('The requested vehicle was not found.', 404);
  const [completions, schedules] = await Promise.all([
    loadEntity('maintenance-completions'),
    loadEntity('maintenance-schedules'),
  ]);
  const owned = completions
    .filter((completion) => completion.car_id === car.id)
    .map((completion) => ({
      ...completion,
      service_name: schedules.find((schedule) => schedule.id === completion.schedule_id)?.task_name
        || 'Maintenance',
    }))
    .sort((first, second) => {
      if (first.completed_date !== second.completed_date) {
        return second.completed_date.localeCompare(first.completed_date);
      }
      return second.completed_mileage - first.completed_mileage;
    });
  return owned;
}

export async function getReminderSettings() {
  const driver = await getSessionDriver();
  if (!driver) return null;
  const drivers = await loadEntity('drivers');
  const row = drivers.find((item) => item.id === driver.id);
  return row ? { reminders_enabled: Boolean(row.reminders_enabled), email: row.email || '' } : null;
}

export async function updateReminderSettings(remindersEnabled, email) {
  const driver = await getSessionDriver();
  if (!driver) throw createApiError('Please sign in again.', 401);
  const enabled = Boolean(remindersEnabled);
  const trimmedEmail = typeof email === 'string' ? email.trim() : '';
  if (enabled && !trimmedEmail) throw createApiError('Please enter an email address.', 400, 'email');
  if (enabled && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    throw createApiError('Please enter a valid email address.', 400, 'email');
  }
  const drivers = await loadEntity('drivers');
  const updatedDrivers = drivers.map((row) => row.id === driver.id
    ? { ...row, reminders_enabled: enabled, email: trimmedEmail }
    : row);
  await saveEntity('drivers', updatedDrivers);
  return { reminders_enabled: enabled, email: trimmedEmail };
}

export function getReminderLog() {
  try {
    const entries = JSON.parse(localStorage.getItem('team1-vmt-reminder-log-v1') || '[]');
    return Array.isArray(entries) ? entries : [];
  } catch {
    return [];
  }
}

// POST /password-resets
export async function requestPasswordReset(phone) {
  const normalized = normalizePhone(phone);
  const drivers = await loadEntity('drivers');
  const driver = drivers.find((row) => normalizePhone(row.phone) === normalized);
  if (!driver) return { code: null };
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const resets = await loadEntity('password-resets');
  resets.push({
    id: crypto.randomUUID(),
    driver_id: driver.id,
    code,
    expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
    used: false,
  });
  await saveEntity('password-resets', resets);
  return { code };
}

// PATCH /password-resets/:code
export async function resetPassword(code, newPassword) {
  if (typeof newPassword !== 'string' || Array.from(newPassword).length < 8) {
    throw createApiError(SHORT_PASSWORD_MESSAGE, 400, 'password');
  }
  const resets = await loadEntity('password-resets');
  const reset = resets.find((row) => row.code === code && !row.used && new Date(row.expires_at).getTime() > Date.now());
  if (!reset) throw createApiError("That code didn't work. Request a new one.", 400, 'code');
  const drivers = await loadEntity('drivers');
  const driverIndex = drivers.findIndex((row) => row.id === reset.driver_id);
  if (driverIndex < 0) throw createApiError("That code didn't work. Request a new one.", 400, 'code');
  drivers[driverIndex] = { ...drivers[driverIndex], password_hash: await hashPassword(newPassword) };
  reset.used = true;

  const snapshotText = localStorage.getItem(SNAPSHOT_KEY);
  if (snapshotText) {
    const candidate = JSON.parse(snapshotText);
    candidate.Driver = drivers;
    candidate.PasswordReset = resets;
    localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(candidate));
  } else {
    const candidate = {
      Driver: drivers,
      Car: await loadEntity('cars'),
      MaintenanceSchedule: await loadEntity('maintenance-schedules'),
      MaintenanceCompletion: await loadEntity('maintenance-completions'),
      PasswordReset: resets,
    };
    localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(candidate));
  }
  return { message: 'Password changed.' };
}

// POST /v1/items — an example of saving a change.
// Throws an Error when required fields are missing (400).
export async function createItem(fields) {
  if (!fields.name) {
    throw new Error('Name is required.');
  }
  const items = await loadEntity('items');
  const item = { id: crypto.randomUUID(), ...fields };
  items.push(item);
  await saveEntity('items', items);
  return item;
}

// Development-only T1 inspection; call explicitly, never as part of normal app startup.
// The console output intentionally excludes the Driver's phone, email and password_hash.
export async function getDemoFixture() {
  const [drivers, cars, maintenanceSchedules, maintenanceCompletions] = await Promise.all([
    loadEntity('drivers'),
    loadEntity('cars'),
    loadEntity('maintenance-schedules'),
    loadEntity('maintenance-completions'),
  ]);
  const driver = drivers.find((row) => row.id === '00000000-0000-4000-8000-000000000001');
  if (!driver) {
    throw new Error('The T1 sample Driver is missing.');
  }

  const car = cars.find((row) => row.driver_id === driver.id);
  if (!car) {
    throw new Error('The T1 sample Car is missing.');
  }

  const supportedSchedule = maintenanceSchedules.filter((row) => (
    matchesVehicleSchedule(row, car)
  ));
  if (supportedSchedule.length === 0) {
    throw new Error('The T1 sample Car has no supported maintenance schedule.');
  }

  const carCompletions = maintenanceCompletions.filter((row) => row.car_id === car.id);
  console.info('Loaded fictional T1 demo data.', {
    driver: {
      id: driver.id,
      reminders_enabled: driver.reminders_enabled,
      created_at: driver.created_at,
    },
    car,
    maintenance_schedules: supportedSchedule,
    maintenance_completions: carCompletions,
  });

  return {
    driver,
    car,
    maintenanceSchedules: supportedSchedule,
    maintenanceCompletions: carCompletions,
  };
}

// Clear all saved changes and go back to the sample data.
export function resetData() {
  localStorage.removeItem(SNAPSHOT_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  Object.keys(localStorage)
    .filter((key) => key.startsWith(`${APP_ID}:`))
    .forEach((key) => localStorage.removeItem(key));
}
