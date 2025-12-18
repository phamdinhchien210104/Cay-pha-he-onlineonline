// src/controller/familyTreeController.js

function getDb(req) {
  return req.app.get('db');
}

/**
 * Lấy toàn bộ dữ liệu gia phả của owner
 * GET /api/dashboard/family-tree
 */
function getFamilyTreeData(req, res) {
  const db = getDb(req);
  const userId = req.user.id;

  // Lấy tất cả people thuộc owner này
  const sqlPeople = `
    SELECT 
      id,
      full_name,
      gender,
      birth_date,
      death_date,
      is_alive,
      generation,
      avatar,
      biography,
      notes
    FROM people
    WHERE owner_id = ?
    ORDER BY generation ASC, id ASC
  `;

  db.all(sqlPeople, [userId], (err, people) => {
    if (err) {
      console.error('Lỗi lấy dữ liệu people:', err.message);
      return res.status(500).json({ success: false, message: 'Lỗi server' });
    }

    // Lấy quan hệ cha mẹ - con
    const sqlRelationships = `
      SELECT 
        r.id,
        r.parent_id,
        r.child_id,
        r.relation_type
      FROM relationships r
      INNER JOIN people p ON r.child_id = p.id
      WHERE p.owner_id = ?
    `;

    db.all(sqlRelationships, [userId], (err2, relationships) => {
      if (err2) {
        console.error('Lỗi lấy relationships:', err2.message);
        return res.status(500).json({ success: false, message: 'Lỗi server' });
      }

      // Lấy quan hệ hôn nhân
      const sqlMarriages = `
        SELECT 
          m.id,
          m.husband_id,
          m.wife_id,
          m.marriage_date,
          m.divorce_date,
          m.notes
        FROM marriages m
        INNER JOIN people p1 ON m.husband_id = p1.id
        WHERE p1.owner_id = ?
      `;

      db.all(sqlMarriages, [userId], (err3, marriages) => {
        if (err3) {
          console.error('Lỗi lấy marriages:', err3.message);
          return res.status(500).json({ success: false, message: 'Lỗi server' });
        }

        return res.json({
          success: true,
          data: {
            people,
            relationships,
            marriages
          }
        });
      });
    });
  });
}

module.exports = {
  getFamilyTreeData
};