import React from "react";
import { Ionicons } from '@expo/vector-icons';

//importar de reacts-navigation
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
//importaciones de contexto y tipo
import { useAuth } from '../contexts/AuthContext';
import { RootStackParamList, MainTabParamList } from '../types/navigation';
import { colors, spacing, typography } from '../styles';
//importar pantallas
import LoginScreen from '../screens/LoginScreen';
import LoadingScreen from '../screens/LoadingScreen';
import HomeScreen from '../screens/HomeScreen';
import UsersScreen from '../screens/UsersScreen';
import CategoriesScreen from '../screens/CategoriesScreen';
import SubcategoriesScreen from '../screens/SubcategoriesScreen';
import ProductsScreen from '../screens/ProductsScreen';
import ProfileScreen from '../screens/ProfileScreen';


//creacion de navegadores
const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

//navegadores principales
const MainTabNavigator = () => {
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textSecondary,
                tabBarStyle: {
                    backgroundColor: colors.surface,
                    borderTopColor: colors.border,
                    height: 60,
                    paddingBottom: spacing.sm,
                    paddingTop: spacing.sm,

                },
                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: typography.fontWeight.medium,

                },
            }}
        >
            {/*cada tab representa una seccion princpial de la aplicacion los iconos cambian dinamicamente segun el esatdo (focused/unfocused)*/}
            {/*tab de inicio - dasbhoard principal */}
            <Tab.Screen
                name="Home"
                component={HomeScreen}
                options={{
                    title: 'Inicio',
                    tabBarIcon: ({ focused, color, size }) => (<Ionicons name={focused ? "home" : "home-outline"} size={size} color={color} />
                    )
                }}
            />
             {/*tab de Categorias - gestion de categorias principales */}
            <Tab.Screen
                name="Categories"
                component={CategoriesScreen}
                options={{
                    title: 'categorias',
                    tabBarIcon: ({ focused, color, size }) => (<Ionicons name={focused ? "folder" : "folder-outline"} size={size} color={color} />
                    )
                }}
            />
             {/*tab de Subcategorias - gestion de subcategorias */}
            <Tab.Screen
                name="Subcategories"
                component={SubcategoriesScreen}
                options={{
                    title: 'subcategorias',
                    tabBarIcon: ({ focused, color, size }) => (<Ionicons name={focused ? "albums" : "albums-outline"} size={size} color={color} />
                    )
                }}
            />
             {/*tab de productos - gestion de productos */}
            <Tab.Screen
                name="Products"
                component={ProductsScreen}
                options={{
                    title: 'productos',
                    tabBarIcon: ({ focused, color, size }) => (<Ionicons name={focused ? "cube" : "cube-outline"} size={size} color={color} />
                    )
                }}
            />
             {/*tab de perfil - configuracion de perfil */}
            <Tab.Screen
                name="Profile"
                component={ProfileScreen}
                options={{
                    title: 'perfil',
                    tabBarIcon: ({ focused, color, size }) => (<Ionicons name={focused ? "person" : "person-outline"} size={size} color={color} />
                    )
                }}
            />
             {/*tab de Usuarios - gestion de usuarios solo admin */}
            <Tab.Screen
                name="Users"
                component={UsersScreen}
                options={{
                    title: 'Usuarios',
                    tabBarIcon: ({ focused, color, size }) => (<Ionicons name={focused ? "people" : "people-outline"} size={size} color={color} />
                    )
                }}
            />


        </Tab.Navigator>
    );
};

//Navegador principal de las aplicaciones 
const AppNavigator = () => {
    const {isAuthenticated, isLoading} = useAuth();
    if(isLoading){
        return <LoadingScreen />;
    }
    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right'}}>
                {isAuthenticated ? (
                    <Stack.Screen name="Main" component={MainTabNavigator} options={{animationTypeForReplace: 'push'}}/>


                ) : (
                    <Stack.Screen name="Login" component={LoginScreen} options={{animationTypeForReplace: 'pop'}}/>
                )}
                
               
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default AppNavigator;