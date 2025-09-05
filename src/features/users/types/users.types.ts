export interface User {
    userId: number;
    role: number;
    userName: string;
    cardNumber?: string;
    participantId?: string;
    personalData?: PersonalData;
    participant?: Participant;
  }
  
  export interface PersonalData {
    personalDataId: string;
    name: string;
    lastName: string;
    dni: string;
    dateBirth: string;
    email: string;
    cellPhone: string;
  }
  
  export interface Participant {
    participantId: string;
    faculty: string;
    career: string;
    type: 'student' | 'teacher' | 'guest';
    personalDataId: string;
    eventId: string;
  }
  
  export interface CreateUserDto {
    role: number;
    userName: string;
    password: string;
    cardNumber?: string;
    personalData: CreatePersonalDataDto;
    participant: CreateParticipantDto;
  }
  
  export interface CreatePersonalDataDto {
    name: string;
    lastName: string;
    dni: string;
    dateBirth: string;
    email: string;
    cellPhone: string;
  }
  
  export interface CreateParticipantDto {
    faculty: string;
    career: string;
    type: 'student' | 'teacher' | 'guest';
    personalDataId: string;
    eventId: string;
  }
  
  export interface UpdateUserDto {
    role?: number;
    userName?: string;
    password?: string;
    cardNumber?: string;
  }