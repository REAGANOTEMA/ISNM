import { media } from '@/utils/media';

export interface GalleryImage {
  src: string;
  alt: string;
  caption: string;
  category: string;
}

export const GALLERY: GalleryImage[] = [
  { src: media('images/diploma-graduates-on-gown-use-it-for-hero.jpg'), alt: 'ISNM diploma graduates in gowns on graduation day', caption: 'Diploma graduates on graduation day', category: 'Graduation' },
  { src: media('images/certificate-nurses-and-midwifery-in-graduation.jpg'), alt: 'Certificate nurses and midwifery graduates at ISNM', caption: 'Certificate nurses and midwives at graduation', category: 'Graduation' },
  { src: media('images/certificate-students-good-for-hero-andsome-pages-as-well.jpg'), alt: 'ISNM certificate students celebrating', caption: 'Certificate students - future healthcare heroes', category: 'Graduation' },
  { src: media('images/certificates-graduates.jpg'), alt: 'ISNM certificate graduates', caption: 'Proud certificate graduates', category: 'Graduation' },
  { src: media('images/graduates-hero2.jpg'), alt: 'ISNM graduates group photo', caption: 'Our graduates, ready to serve', category: 'Graduation' },
  { src: media('images/graduates-hero3.jpg'), alt: 'ISNM graduates celebrating success', caption: 'Celebrating academic excellence', category: 'Graduation' },
  { src: media('images/graduates-hero4.jpg'), alt: 'ISNM graduation celebration', caption: 'A milestone of dedication', category: 'Graduation' },
  { src: media('images/graduation-celebrations.jpg'), alt: 'Graduation celebrations at ISNM', caption: 'Graduation day celebrations', category: 'Graduation' },
  { src: media('images/graduation-celebrations1.jpg'), alt: 'Graduates celebrating at ISNM', caption: 'Joyful graduation moments', category: 'Graduation' },
  { src: media('images/graduation-celebrations2.jpg'), alt: 'ISNM graduation ceremony', caption: 'Graduation ceremony highlights', category: 'Graduation' },
  { src: media('images/graduation-celebrations3.jpg'), alt: 'ISNM graduates and faculty', caption: 'Graduates with faculty', category: 'Graduation' },
  { src: media('images/graduation-celebrations4.jpg'), alt: 'ISNM graduation day', caption: 'Proud moments on graduation day', category: 'Graduation' },
  { src: media('images/graduation-celebrations5.jpg'), alt: 'ISNM graduation group', caption: 'Together we celebrate success', category: 'Graduation' },
  { src: media('images/graduation-celebrations6.jpg'), alt: 'ISNM graduation festivities', caption: 'Graduation festivities', category: 'Graduation' },
  { src: media('images/parents-sitted-on-graduation-day.jpg'), alt: 'Parents celebrating with graduates at ISNM', caption: 'Families celebrating our graduates', category: 'Graduation' },
  { src: media('images/skills-lab-nurses.jpeg'), alt: 'Nursing students practising in the ISNM skills laboratory', caption: 'Hands-on practice in the skills laboratory', category: 'Skills Lab' },
  { src: media('images/skills-lab-s.jpeg'), alt: 'Students training with clinical simulation equipment', caption: 'Clinical simulation and skills practice', category: 'Skills Lab' },
  { src: media('images/skill-nurses.jpeg'), alt: 'Nursing students in skills training', caption: 'Building clinical competence', category: 'Skills Lab' },
  { src: media('images/students-in-class.jpg'), alt: 'Students in an ISNM classroom session', caption: 'Engaging classroom sessions', category: 'Classrooms' },
  { src: media('images/classes.JPG'), alt: 'ISNM lecture in progress', caption: 'Theory sessions with experienced tutors', category: 'Classrooms' },
  { src: media('images/class.JPG'), alt: 'Students learning in class at ISNM', caption: 'Interactive learning environment', category: 'Classrooms' },
  { src: media('images/classroom-photo-certificates-in-nurses-and-diploma.jpeg'), alt: 'Certificate and diploma students in classroom', caption: 'Certificate and diploma students in class', category: 'Classrooms' },
  { src: media('images/computer-students.jpeg'), alt: 'Students in the ISNM computer laboratory', caption: 'Digital learning in the computer laboratory', category: 'Computer Lab' },
  { src: media('images/computer-students.jfif'), alt: 'Computer lab session at ISNM', caption: 'ICT skills for modern healthcare', category: 'Computer Lab' },
  { src: media('images/revision-library.jpg'), alt: 'Students revising in the ISNM library', caption: 'Quiet study and revision in the library', category: 'Library' },
  { src: media('images/general-overview.jpeg'), alt: 'General overview of the ISNM campus', caption: 'The ISNM campus community', category: 'Campus' },
  { src: media('images/school.JPG'), alt: 'ISNM school campus', caption: 'Iganga School of Nursing & Midwifery campus', category: 'Campus' },
  { src: media('images/students.jpg'), alt: 'ISNM students', caption: 'Our vibrant student community', category: 'Campus' },
  { src: media('images/diploma-hostel.jpeg'), alt: 'Student hostel accommodation at ISNM', caption: 'Student accommodation and welfare', category: 'Campus' },
  { src: media('images/staffs-meeting1.JPG'), alt: 'ISNM staff meeting', caption: 'Staff collaboration and planning', category: 'Staff' },
  { src: media('images/staffs-meeting2.JPG'), alt: 'ISNM staff in a meeting', caption: 'Dedicated faculty committed to excellence', category: 'Staff' },
  { src: media('images/staffs-meeting4.jpg'), alt: 'ISNM staff team meeting', caption: 'Professional staff development', category: 'Staff' },
  { src: media('images/guets-official.jpg'), alt: 'Officials and guests at ISNM event', caption: 'Distinguished guests at ISNM', category: 'Events' },
  { src: media('images/new-and-old-principal-shaking-hands.JPG'), alt: 'New and former principal shaking hands', caption: 'Leadership transition and continuity', category: 'Leadership' },
  { src: media('images/principal-old-and-current.JPG'), alt: 'ISNM principals past and present', caption: 'A legacy of servant leadership', category: 'Leadership' },
];
