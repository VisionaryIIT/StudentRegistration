import { Text, TouchableOpacity} from 'react-native'
import React from 'react'
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@clerk/expo';
export default function Profile(){
    const router= useRouter();
    const {signOut}=useAuth();
    const handleSignOut = async()=>{
        try{
            await signOut();
            router.replace("/(auth)/sign-in")
        } catch(error){
            console.error("Error signing out :", error);
        }
    }
    return(
        <SafeAreaView>
            <Text>Profile</Text>
            <TouchableOpacity onPress={handleSignOut}>
                <Text>SignOut</Text>
            </TouchableOpacity>
        </SafeAreaView>
    )
}
