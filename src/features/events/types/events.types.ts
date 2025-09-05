export interface Event {
    eventId: string;
    title: string;
    description: string;
    startTime: string;
    endTime: string;
    place: string;
    createAt: string;
    materials?: Material[];
  }
  
  export interface Material {
    materialId: string;
    materialUrl: string;
    title: string;
    description?: string;
    type: 'PDF' | 'VIDEO' | 'ZIP' | 'IMAGE' | 'OTHER';
    createAt: string;
    eventId: string;
  }
  
  export interface CreateEventDto {
    title: string;
    description: string;
    startTime: string;
    endTime: string;
    place: string;
    materials?: CreateMaterialDto[];
  }
  
  export interface CreateMaterialDto {
    materialUrl: string;
    title: string;
    description?: string;
    type: 'PDF' | 'VIDEO' | 'ZIP' | 'IMAGE' | 'OTHER';
  }
  
  export interface UpdateEventDto {
    title?: string;
    description?: string;
    startTime?: string;
    endTime?: string;
    place?: string;
  }