import 'dotenv/config';
import { db } from './index.js';
import bcrypt from 'bcryptjs';
import { todos, users } from './schema.js';

async function seed() {
    console.log('Seeding database...');

    // Hapus data opsional
    await db.delete(todos);
    await db.delete(users);

    const plainPassword = 'password123';
    // Gunakan await untuk hash password, ini wajib
    const hashedPassword = await bcrypt.hash(plainPassword, 10); 

    // Buat user dummy
    const user1 = await db.insert(users).values({
        name: 'san adam',
        username: 'adam01',
        password: hashedPassword,
    }).returning();
    
    // Ambil ID user yang baru dibuat
    const user1Id = user1[0].id; 

    // ✅ PERBAIKAN: Nilai 'surah' dan 'status' (ayat) diubah menjadi string ('1', '2', '255')
    await db.insert(todos).values([
        { 
            note: 'Ingat untuk membaca Al-Fatihah (Surat 1)', 
            userId: user1Id,
            surah: '1',      // Sekarang string
            status: '1'      // Sekarang string (Ayat 1)
        },
        { 
            note: 'Tadabbur QS Al-Baqarah ayat 255', 
            userId: user1Id,
            surah: '2',      // Sekarang string
            status: '255'    // Sekarang string (Ayat 255)
        }
    ]);

    console.log('✅ Seeding completed!');
    process.exit(0);
}

seed().catch((err) => {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
});