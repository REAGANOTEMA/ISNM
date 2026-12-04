import { media } from '@/utils/media';

export interface GalleryImage {
  src: string;
  alt: string;
  caption: string;
  category: string;
}

export const GALLERY: GalleryImage[] = [
  {
    src: media('images/diploma-graduates-on-gown-use-it-for-hero.jpg'),
    alt: 'ISNM diploma graduates in gowns on graduation day',
    caption: 'Diploma graduates on graduation day',
    category: 'Graduation',
  },
  {
    src: media('images/certificate-nurses-and-midwifery-in-graduation.jpg'),
    alt: 'Certificate nurses and midwifery graduates at ISNM',
    caption: 'Certificate nurses and midwives at graduation',
    category: 'Graduation',
  },
  {
    src: media('images/skills-lab-nurses.jpeg'),
    alt: 'Nursing students practising in the ISNM skills laboratory',
    caption: 'Hands-on practice in the skills laboratory',
    category: 'Skills Lab',
  },
  {
    src: media('images/skills-lab-s.jpeg'),
    alt: 'Students training with clinical simulation equipment',
    caption: 'Clinical simulation and skills practice',
    category: 'Skills Lab',
  },
  {
    src: media('images/revision-library.jpg'),
    alt: 'Students revising in the ISNM library',
    caption: 'Quiet study and revision in the library',
    category: 'Library',
  },
  {
    src: media('images/computer-students.jpeg'),
    alt: 'Students in the ISNM computer laboratory',
    caption: 'Digital learning in the computer laboratory',
    category: 'Computer Lab',
  },
  {
    src: media('images/students-in-class.jpg'),
    alt: 'Students in an ISNM classroom session',
    caption: 'Engaging classroom sessions',
    category: 'Classrooms',
  },
  {
    src: media('images/classes.JPG'),
    alt: 'ISNM lecture in progress',
    caption: 'Theory sessions with experienced tutors',
    category: 'Classrooms',
  },
  {
    src: media('images/general-overview.jpeg'),
    alt: 'General overview of the ISNM campus',
    caption: 'The ISNM campus community',
    category: 'Campus',
  },
  {
    src: media('images/parents-sitted-on-graduation-day.jpg'),
    alt: 'Parents celebrating with graduates at ISNM',
    caption: 'Families celebrating our graduates',
    category: 'Graduation',
  },
  {
    src: media('images/diploma-hostel.jpeg'),
    alt: 'Student hostel accommodation at ISNM',
    caption: 'Student accommodation and welfare',
    category: 'Hostel',
  },
  {
    src: media('images/staffs-meeting1.JPG'),
    alt: 'ISNM staff meeting',
    caption: 'Staff collaboration and planning',
    category: 'Staff',
  },
];
