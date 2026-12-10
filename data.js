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
export const DEMO_CAR_ID = '00000000-0000-4000-8000-000000000002';

// Read an entity's rows: saved changes first, otherwise the sample JSON file.
async function loadEntity(entity) {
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
function saveEntity(entity, rows) {
  localStorage.setItem(`${APP_ID}:${entity}`, JSON.stringify(rows));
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

// GET /cars/:id/upcoming-maintenance
export async function getUpcomingMaintenance(carId) {
  const [cars, schedules, completions] = await Promise.all([
    loadEntity('cars'),
    loadEntity('maintenance-schedules'),
    loadEntity('maintenance-completions'),
  ]);
  const car = cars.find((row) => row.id === carId);
  const matchingSchedules = car
    ? schedules.filter((row) => (
      row.make === car.make && row.model === car.model && row.year === car.year
    ))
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

// POST /v1/items — an example of saving a change.
// Throws an Error when required fields are missing (400).
export async function createItem(fields) {
  if (!fields.name) {
    throw new Error('Name is required.');
  }
  const items = await loadEntity('items');
  const item = { id: crypto.randomUUID(), ...fields };
  items.push(item);
  saveEntity('items', items);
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
    row.make === car.make && row.model === car.model && row.year === car.year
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
  Object.keys(localStorage)
    .filter((key) => key.startsWith(`${APP_ID}:`))
    .forEach((key) => localStorage.removeItem(key));
}
