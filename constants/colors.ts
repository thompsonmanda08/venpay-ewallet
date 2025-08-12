export const colors = {
  primary: '#1c2670',
  secondary: '#e02020',
  warning: '#fbc02d',
  success: '#95D5B2',
  error: '#e40744',
  white: '#FFFFFF',
  shadow: '#f4f1ff',

  background: '#ffffff',
  foreground: '#0e0e11',
  border: '#e4e4e7',
  input: '#d4d4d8',
  card: '#ffffff',
  text: '#0e0e11',
  textSecondary: '#2c313a',
  placeholder: '#9E9E9E',

  gray: {
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#EEEEEE',
    300: '#E0E0E0',
    400: '#BDBDBD',
    500: '#9E9E9E',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121',
  },
};

export const primary = {
  '50': '#ecf4ff',
  '100': '#dceaff',
  '200': '#c0d8ff',
  '300': '#99bcff',
  '400': '#7195ff',
  '500': '#506fff',
  '600': '#3145fa',
  '700': '#2534dd',
  '800': '#212fb2',
  '900': '#1c2670',
  '950': '#151b51',
};

export const secondary = {
  50: '#fefbec',
  100: '#fcf1c9',
  200: '#fae28d',
  300: '#f8d364',
  400: '#f5b92a',
  500: '#ef9911',
  600: '#d3740c',
  700: '#af510e',
  800: '#8e3f12',
  900: '#753412',
  950: '#431a05',
};

export const getTransactionColor = (type: string) => {
  switch (type) {
    case 'deposit':
    case 'transfer_in':
    case 'refund':
    case 'top_up':
      return 'bg-green-500'; // Money coming in
    case 'withdrawal':
    case 'transfer_out':
    case 'payment':
    case 'fees':
      return 'bg-red-500'; // Money going out
    default:
      return 'bg-primary';
  }
};

export const getStatusColor = (status: string) => {
  switch (status) {
    case 'completed':
      return 'text-green-600 bg-green-50 rounded-md';
    case 'pending':
      return 'text-yellow-600 bg-yellow-50 rounded-md';
    case 'failed':
      return 'text-red-600 bg-red-50 rounded-md';
    default:
      return 'text-primary bg-slate-50 rounded-md';
  }
};
