// Root Navigator - Handles Auth and Main Navigation
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuth } from '../contexts/AuthContext';
import { GuardianProvider } from '../contexts/GuardianContext';
import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';
import { LoadingScreen } from '../components/LoadingScreen';
import { GuardianSetupScreen } from '../screens/GuardianSetupScreen';
import { GuardianAlertScreen } from '../screens/GuardianAlertScreen';

const Stack = createStackNavigator();

export const RootNavigator = () => {
  const { user, loading } = useAuth();
  const navigationRef = React.useRef(null);

  if (loading) {
    return <LoadingScreen message="Loading Raksha AI..." />;
  }

  return (
    <NavigationContainer ref={navigationRef}>
      {user ? (
        <GuardianProvider navigation={navigationRef}>
          <Stack.Navigator
            screenOptions={{
              headerShown: false,
            }}
          >
            <Stack.Screen name="Main" component={MainNavigator} />
            <Stack.Screen 
              name="GuardianSetup" 
              component={GuardianSetupScreen}
              options={{
                headerShown: true,
                title: 'Guardian Setup',
                presentation: 'modal'
              }}
            />
            <Stack.Screen 
              name="GuardianAlert" 
              component={GuardianAlertScreen}
              options={{
                headerShown: false,
                presentation: 'fullScreenModal',
                gestureEnabled: false
              }}
            />
          </Stack.Navigator>
        </GuardianProvider>
      ) : (
        <AuthNavigator />
      )}
    </NavigationContainer>
  );
};
