import { RouterProvider } from 'react-router-dom';
import { appRouter } from './app/routes';

const App = (): JSX.Element => {
  return <RouterProvider router={appRouter} />;
};

export default App;
