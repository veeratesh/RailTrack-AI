// Populates the database with the same sample data used by the interactive
// demo (RailTrack-AI-Laser-Marking.html), so the API and the demo agree.
const { v4: uuid } = require("uuid");
const bcrypt = require("bcryptjs");
const db = require("./index");

const DIVISIONS = ["Chennai Division", "Trichy Division", "Madurai Division", "Salem Division"];
const VENDORS = ["ICF Chennai", "ABB Railway", "Texmaco Rail", "Penner Industries", "RDSO Certified Co."];

const assetSeed = [
  ["Elastic Rail Clip", "ERC-2201", "Rail Clip", 45, 20],
  ["Fish Plate Bolt Set", "FPB-1145", "Fastener Bolt", 8, 10],
  ["Concrete Sleeper Type-A", "SLP-3390", "Sleeper", 120, 30],
  ["Rail Pad EVA-5", "RPD-2278", "Rail Pad", 2, 5],
  ["Bearing Plate MS-12", "BRP-4402", "Bearing Plate", 85, 25],
  ["Chair Insert Nylon-66", "CHI-5581", "Chair Insert", 0, 8],
  ["Fastener Bolt HD-8", "FBH-6620", "Fastener Bolt", 60, 20],
  ["Fish Plate 60kg", "FPL-7734", "Fish Plate", 30, 15],
];

const userSeed = [
  ["John Smith", "admin@railtrack.com", "Operations", "Admin", "Active"],
  ["Sarah Johnson", "engineer@railtrack.com", "Station Operations", "Engineer", "Active"],
  ["Mike Rodriguez", "mike.rodriguez@railtrack.com", "Maintenance", "Engineer", "Active"],
  ["Emily Chen", "inspector@railtrack.com", "Data & Analytics", "Inspector", "Active"],
  ["David Wilson", "david.wilson@railtrack.com", "Safety & Compliance", "Inspector", "Inactive"],
  ["Lisa Thompson", "viewer@railtrack.com", "Operations", "Viewer", "Active"],
];

function statusFor(qty, min) {
  if (qty === 0) return "Out of Stock";
  if (qty < min) return qty <= min / 2 ? "Critical" : "Low Stock";
  return "In Stock";
}

function run() {
  const insertUser = db.prepare(`
    INSERT INTO users (id,name,email,password_hash,role,department,status,last_login)
    VALUES (@id,@name,@email,@password_hash,@role,@department,@status,@last_login)
  `);
  const insertAsset = db.prepare(`
    INSERT INTO assets (id,item_number,asset_name,component_type,vendor_name,division,
      track_number,location,lot_number,manufacture_date,supply_date,warranty_date,
      installation_date,qty,min_threshold,status,created_by)
    VALUES (@id,@item_number,@asset_name,@component_type,@vendor_name,@division,
      @track_number,@location,@lot_number,@manufacture_date,@supply_date,@warranty_date,
      @installation_date,@qty,@min_threshold,@status,@created_by)
  `);
  const insertActivity = db.prepare(`
    INSERT INTO activity_log (id,message,type,actor_id) VALUES (@id,@message,@type,@actor_id)
  `);
  const insertMaintenance = db.prepare(`
    INSERT INTO maintenance_records (id,asset_id,performed_by,action,status,scheduled_at,completed_at)
    VALUES (@id,@asset_id,@performed_by,@action,@status,@scheduled_at,@completed_at)
  `);
  const insertInspection = db.prepare(`
    INSERT INTO inspections (id,asset_id,inspector_id,result,notes)
    VALUES (@id,@asset_id,@inspector_id,@result,@notes)
  `);

  const passwordHash = bcrypt.hashSync("railtrack123", 8);
  const seededUsers = userSeed.map(([name, email, department, role, status]) => {
    const row = { id: uuid(), name, email, password_hash: passwordHash, role, department, status, last_login: new Date().toISOString() };
    insertUser.run(row);
    return row;
  });
  const adminId = seededUsers[0].id;

  const txn = db.transaction(() => {
    const assetIds = [];
    assetSeed.forEach(([assetName, itemNumber, componentType, qty, min], i) => {
      const assetId = uuid();
      assetIds.push(assetId);
      insertAsset.run({
        id: assetId,
        item_number: itemNumber,
        asset_name: assetName,
        component_type: componentType,
        vendor_name: VENDORS[i % VENDORS.length],
        division: DIVISIONS[i % DIVISIONS.length],
        track_number: "TRK-" + (100 + i * 7),
        location: "Warehouse " + String.fromCharCode(65 + (i % 3)),
        lot_number: "LOT-" + (2200 + i * 13),
        manufacture_date: "2024-0" + ((i % 9) + 1) + "-11",
        supply_date: "2024-0" + ((i % 9) + 1) + "-21",
        warranty_date: "2026-0" + ((i % 9) + 1) + "-11",
        installation_date: "2024-0" + ((i % 9) + 1) + "-11",
        qty, min_threshold: min,
        status: statusFor(qty, min),
        created_by: adminId,
      });
    });

    // A handful of maintenance & inspection records so the Analytics page's
    // "Maintenance Trends" / inspection-pass-rate figures are real aggregates
    // rather than empty tables.
    const engineerId = seededUsers[1].id;
    const inspectorId = seededUsers[3].id;
    const maintActions = [
      ["Torque check", "Completed"], ["Corrosion inspection", "Completed"],
      ["Replacement", "Scheduled"], ["Alignment check", "Completed"],
      ["Torque check", "Overdue"], ["Lubrication", "Completed"],
    ];
    assetIds.forEach((assetId, i) => {
      const [action, status] = maintActions[i % maintActions.length];
      insertMaintenance.run({
        id: uuid(), asset_id: assetId, performed_by: engineerId, action, status,
        scheduled_at: new Date(Date.now() - (i + 1) * 86400000 * 3).toISOString(),
        completed_at: status === "Completed" ? new Date(Date.now() - i * 86400000).toISOString() : null,
      });
      insertInspection.run({
        id: uuid(), asset_id: assetId, inspector_id: inspectorId,
        result: i % 7 === 0 ? "Fail" : i % 5 === 0 ? "Flagged" : "Pass",
        notes: "Routine periodic inspection",
      });
    });

    insertActivity.run({ id: uuid(), message: "Database seeded with sample fittings and users", type: "success", actor_id: adminId });
  });
  txn();

  console.log(`Seeded ${assetSeed.length} assets and ${userSeed.length} users.`);
  console.log("Demo login: admin@railtrack.com / railtrack123 (also engineer@ / inspector@ / viewer@)");
}

run();
