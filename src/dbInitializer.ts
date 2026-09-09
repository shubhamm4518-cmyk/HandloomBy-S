import { collection, getDocs, setDoc, doc, limit, query, deleteDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { DEFAULT_PRODUCTS, DEFAULT_CATEGORIES, DEFAULT_COUPONS, DEFAULT_REVIEWS, DEFAULT_HERO_SLIDES } from './data';

export async function seedDatabaseIfEmpty() {
  try {
    let snapshot: any = null;
    let shouldSeed = false;
    try {
      const productsQuery = query(collection(db, 'products'), limit(10));
      snapshot = await getDocs(productsQuery);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'products');
    }

    let needsMigration = false;
    if (snapshot && !snapshot.empty) {
      // Check if any product contains "Saree" or has the old handloom category to trigger migration
      snapshot.forEach((docSnap: any) => {
        const data = docSnap.data();
        if (
          data && 
          (String(data.title).toLowerCase().includes('saree') || 
           data.category === 'handloom-products' ||
           data.category === 'decorative-items' ||
           data.title === 'Royal Banarasi Silk Saree')
        ) {
          needsMigration = true;
        }
      });
    }

    if (needsMigration) {
      console.log('Old handloom/saree data detected. Initiating clean migration to Crochet products...');
      
      // Clear old categories
      try {
        const catSnap = await getDocs(collection(db, 'categories'));
        for (const docSnap of catSnap.docs) {
          await deleteDoc(doc(db, 'categories', docSnap.id));
        }
      } catch (e) {
        console.error('Error clearing old categories:', e);
      }

      // Clear old products
      try {
        const prodSnap = await getDocs(collection(db, 'products'));
        for (const docSnap of prodSnap.docs) {
          await deleteDoc(doc(db, 'products', docSnap.id));
        }
      } catch (e) {
        console.error('Error clearing old products:', e);
      }

      // Clear old coupons
      try {
        const coupSnap = await getDocs(collection(db, 'coupons'));
        for (const docSnap of coupSnap.docs) {
          await deleteDoc(doc(db, 'coupons', docSnap.id));
        }
      } catch (e) {
        console.error('Error clearing old coupons:', e);
      }

      // Clear old reviews
      try {
        const revSnap = await getDocs(collection(db, 'reviews'));
        for (const docSnap of revSnap.docs) {
          await deleteDoc(doc(db, 'reviews', docSnap.id));
        }
      } catch (e) {
        console.error('Error clearing old reviews:', e);
      }
      
      // Set flag to trigger the seed logic below
      shouldSeed = true;
    }

    if (!snapshot || snapshot.empty || shouldSeed) {
      console.log('Database is empty or cleared, seeding default crochet data...');
      
      // Seed Categories
      for (const cat of DEFAULT_CATEGORIES) {
        try {
          await setDoc(doc(db, 'categories', cat.id), cat);
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `categories/${cat.id}`);
        }
      }
      
      // Seed Products
      for (const prod of DEFAULT_PRODUCTS) {
        try {
          await setDoc(doc(db, 'products', prod.id), prod);
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `products/${prod.id}`);
        }
      }
      
      // Seed Coupons
      for (const coupon of DEFAULT_COUPONS) {
        try {
          await setDoc(doc(db, 'coupons', coupon.id), coupon);
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `coupons/${coupon.id}`);
        }
      }

      // Seed Reviews
      for (const review of DEFAULT_REVIEWS) {
        try {
          await setDoc(doc(db, 'reviews', review.id), review);
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `reviews/${review.id}`);
        }
      }

      // Seed Hero Slides
      for (const slide of DEFAULT_HERO_SLIDES) {
        try {
          await setDoc(doc(db, 'hero-slides', slide.id), slide);
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `hero-slides/${slide.id}`);
        }
      }

      console.log('Seeding complete!');
      return true;
    } else {
      console.log('Database already contains correct product structure, checking hero-slides.');
      // Check and seed hero-slides independently for existing databases
      try {
        const slidesSnap = await getDocs(collection(db, 'hero-slides'));
        if (slidesSnap.empty) {
          console.log('No hero-slides found in existing database, seeding defaults...');
          for (const slide of DEFAULT_HERO_SLIDES) {
            await setDoc(doc(db, 'hero-slides', slide.id), slide);
          }
        }
      } catch (err) {
        console.error('Error seeding missing hero slides:', err);
      }
      return false;
    }
  } catch (error) {
    console.error('Error seeding database:', error);
    return false;
  }
}