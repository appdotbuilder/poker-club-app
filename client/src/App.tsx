
import { useState, useEffect, useCallback } from 'react';
import { trpc } from '@/utils/trpc';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Calendar, Trophy, Users, Bell, LogOut, UserPlus, Edit, Crown } from 'lucide-react';
import type { 
  User, 
  Tournament, 
  Player, 
  LoginInput, 
  RegisterInput, 
  CreateTournamentInput,
  CreatePlayerInput,
  SendPushNotificationInput
} from '../../server/src/schema';

type AuthState = {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
};

function App() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false
  });
  
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'login' | 'register' | 'dashboard'>('login');

  // Form states
  const [loginForm, setLoginForm] = useState<LoginInput>({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState<RegisterInput>({ 
    email: '', 
    password: '', 
    role: 'player' 
  });
  const [tournamentForm, setTournamentForm] = useState<CreateTournamentInput>({
    name: '',
    date: new Date(),
    guaranteed_prize: 0,
    image_url: null
  });
  const [playerForm, setPlayerForm] = useState<CreatePlayerInput>({
    name: '',
    photo_url: null,
    phone: null,
    email: '',
    state: null,
    city: null
  });
  const [notificationForm, setNotificationForm] = useState<SendPushNotificationInput>({
    title: '',
    message: '',
    target_role: null
  });

  // Load data functions
  const loadTournaments = useCallback(async () => {
    try {
      const result = await trpc.getTournaments.query();
      setTournaments(result);
    } catch (err) {
      console.error('Failed to load tournaments:', err);
      setError('Failed to load tournaments');
    }
  }, []);

  const loadPlayers = useCallback(async () => {
    if (authState.user?.role === 'admin') {
      try {
        const result = await trpc.getPlayers.query();
        setPlayers(result);
      } catch (err) {
        console.error('Failed to load players:', err);
        setError('Failed to load players');
      }
    }
  }, [authState.user?.role]);

  useEffect(() => {
    if (authState.isAuthenticated) {
      loadTournaments();
      loadPlayers();
    }
  }, [authState.isAuthenticated, loadTournaments, loadPlayers]);

  // Authentication handlers
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const response = await trpc.login.mutate(loginForm);
      setAuthState({
        user: response.user,
        token: response.token,
        isAuthenticated: true
      });
      setActiveView('dashboard');
    } catch (err) {
      console.error('Login failed:', err);
      setError('Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const response = await trpc.register.mutate(registerForm);
      setAuthState({
        user: response.user,
        token: response.token,
        isAuthenticated: true
      });
      setActiveView('dashboard');
    } catch (err) {
      console.error('Registration failed:', err);
      setError('Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    setAuthState({ user: null, token: null, isAuthenticated: false });
    setActiveView('login');
  };

  // Tournament handlers
  const handleCreateTournament = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const response = await trpc.createTournament.mutate(tournamentForm);
      setTournaments((prev: Tournament[]) => [...prev, response]);
      setTournamentForm({
        name: '',
        date: new Date(),
        guaranteed_prize: 0,
        image_url: null
      });
    } catch (err) {
      console.error('Failed to create tournament:', err);
      setError('Failed to create tournament');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterForTournament = async (tournamentId: number) => {
    if (!authState.user) return;
    
    setIsLoading(true);
    setError(null);
    try {
      await trpc.registerForTournament.mutate({
        tournament_id: tournamentId,
        player_id: authState.user.id
      });
      // Show success message by clearing error
      setError(null);
    } catch (err) {
      console.error('Failed to register for tournament:', err);
      setError('Failed to register for tournament');
    } finally {
      setIsLoading(false);
    }
  };

  // Player management handlers
  const handleCreatePlayer = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const response = await trpc.createPlayer.mutate(playerForm);
      setPlayers((prev: Player[]) => [...prev, response]);
      setPlayerForm({
        name: '',
        photo_url: null,
        phone: null,
        email: '',
        state: null,
        city: null
      });
    } catch (err) {
      console.error('Failed to create player:', err);
      setError('Failed to create player');
    } finally {
      setIsLoading(false);
    }
  };

  // Push notification handler
  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      await trpc.sendPushNotification.mutate(notificationForm);
      setNotificationForm({
        title: '',
        message: '',
        target_role: null
      });
    } catch (err) {
      console.error('Failed to send notification:', err);
      setError('Failed to send notification');
    } finally {
      setIsLoading(false);
    }
  };

  // Login/Register View
  if (!authState.isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-600 via-orange-500 to-orange-400 flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-gray-900 border-gray-800 text-white">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-3 rounded-full">
                <Trophy className="h-8 w-8 text-white" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent">
              🃏 Poker Club
            </CardTitle>
            <CardDescription className="text-gray-300">
              Welcome to the ultimate poker experience
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeView} onValueChange={(value: string) => setActiveView(value as 'login' | 'register')}>
              <TabsList className="grid w-full grid-cols-2 bg-gray-800">
                <TabsTrigger value="login" className="data-[state=active]:bg-orange-600">Login</TabsTrigger>
                <TabsTrigger value="register" className="data-[state=active]:bg-orange-600">Register</TabsTrigger>
              </TabsList>
              
              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4">
                  <Input
                    type="email"
                    placeholder="Email"
                    value={loginForm.email}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setLoginForm((prev: LoginInput) => ({ ...prev, email: e.target.value }))
                    }
                    className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-400"
                    required
                  />
                  <Input
                    type="password"
                    placeholder="Password"
                    value={loginForm.password}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setLoginForm((prev: LoginInput) => ({ ...prev, password: e.target.value }))
                    }
                    className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-400"
                    required
                  />
                  <Button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
                  >
                    {isLoading ? 'Logging in...' : 'Login'}
                  </Button>
                </form>
              </TabsContent>
              
              <TabsContent value="register">
                <form onSubmit={handleRegister} className="space-y-4">
                  <Input
                    type="email"
                    placeholder="Email"
                    value={registerForm.email}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setRegisterForm((prev: RegisterInput) => ({ ...prev, email: e.target.value }))
                    }
                    className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-400"
                    required
                  />
                  <Input
                    type="password"
                    placeholder="Password (min 6 characters)"
                    value={registerForm.password}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setRegisterForm((prev: RegisterInput) => ({ ...prev, password: e.target.value }))
                    }
                    className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-400"
                    minLength={6}
                    required
                  />
                  <select
                    value={registerForm.role}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                      setRegisterForm((prev: RegisterInput) => ({ ...prev, role: e.target.value as 'player' | 'admin' }))
                    }
                    className="w-full p-2 bg-gray-800 border border-gray-700 rounded-md text-white"
                  >
                    <option value="player">Player</option>
                    <option value="admin">Administrator</option>
                  </select>
                  <Button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
                  >
                    {isLoading ? 'Registering...' : 'Register'}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
            
            {error && (
              <Alert className="mt-4 bg-red-900 border-red-800">
                <AlertDescription className="text-red-300">{error}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Main Dashboard
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gradient-to-r from-orange-600 to-orange-500 p-4 shadow-lg">
        <div className="flex items-center justify-between max-w-6xl mx-auto">
          <div className="flex items-center space-x-3">
            <div className="bg-white p-2 rounded-full">
              <Trophy className="h-6 w-6 text-orange-600" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">🃏 Poker Club</h1>
              <p className="text-orange-100 text-sm">
                Welcome, {authState.user?.email} ({authState.user?.role})
              </p>
            </div>
          </div>
          <Button
            onClick={handleLogout}
            variant="outline"
            className="border-orange-200 text-orange-100 hover:bg-orange-700"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-4">
        {authState.user?.role === 'player' ? (
          // Player View
          <div className="space-y-6">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="flex items-center text-orange-400">
                  <Calendar className="h-5 w-5 mr-2" />
                  Tournament Schedule
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Upcoming poker tournaments - Register now! 🎯
                </CardDescription>
              </CardHeader>
              <CardContent>
                {tournaments.length === 0 ? (
                  <p className="text-gray-400 text-center py-8">
                    No tournaments scheduled yet. Check back soon! 🕐
                  </p>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {tournaments.map((tournament: Tournament) => (
                      <Card key={tournament.id} className="bg-gray-900 border-gray-600">
                        {tournament.image_url && (
                          <div className="h-32 bg-gradient-to-br from-orange-500 to-orange-600 rounded-t-lg relative overflow-hidden">
                            <img 
                              src={tournament.image_url} 
                              alt={tournament.name}
                              className="w-full h-full object-cover opacity-75"
                            />
                          </div>
                        )}
                        <CardContent className="p-4">
                          <h3 className="font-bold text-lg text-orange-400 mb-2">
                            {tournament.name}
                          </h3>
                          <div className="space-y-2 text-sm text-gray-300">
                            <p className="flex items-center">
                              <Calendar className="h-4 w-4 mr-2 text-orange-500" />
                              {tournament.date.toLocaleDateString()}
                            </p>
                            <p className="flex items-center">
                              <Trophy className="h-4 w-4 mr-2 text-orange-500" />
                              ${tournament.guaranteed_prize.toLocaleString()} Guaranteed
                            </p>
                            {tournament.champion_id && (
                              <Badge className="bg-yellow-600 text-yellow-100">
                                <Crown className="h-3 w-3 mr-1" />
                                Champion Decided
                              </Badge>
                            )}
                          </div>
                          <Button
                            onClick={() => handleRegisterForTournament(tournament.id)}
                            disabled={isLoading || !!tournament.champion_id}
                            className="w-full mt-4 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
                          >
                            {tournament.champion_id ? 'Tournament Complete' : 'Register Now! 🚀'}
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        ) : (
          // Admin View
          <Tabs defaultValue="tournaments" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4 bg-gray-800">
              <TabsTrigger value="tournaments" className="data-[state=active]:bg-orange-600">
                <Trophy className="h-4 w-4 mr-2" />
                Tournaments
              </TabsTrigger>
              <TabsTrigger value="players" className="data-[state=active]:bg-orange-600">
                <Users className="h-4 w-4 mr-2" />
                Players
              </TabsTrigger>
              <TabsTrigger value="create-tournament" className="data-[state=active]:bg-orange-600">
                <UserPlus className="h-4 w-4 mr-2" />
                New Tournament
              </TabsTrigger>
              <TabsTrigger value="notifications" className="data-[state=active]:bg-orange-600">
                <Bell className="h-4 w-4 mr-2" />
                Notifications
              </TabsTrigger>
            </TabsList>

            <TabsContent value="tournaments">
              <Card className="bg-gray-800 border-gray-700">
                <CardHeader>
                  <CardTitle className="text-orange-400">Tournament Management</CardTitle>
                  <CardDescription className="text-gray-300">
                    Manage all tournaments and track results
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    {tournaments.map((tournament: Tournament) => (
                      <Card key={tournament.id} className="bg-gray-900 border-gray-600">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-bold text-lg text-orange-400">
                                {tournament.name}
                              </h3>
                              <p className="text-gray-300">
                                📅 {tournament.date.toLocaleDateString()}
                              </p>
                              <p className="text-gray-300">
                                💰 ${tournament.guaranteed_prize.toLocaleString()}
                              </p>
                            </div>
                            <div className="flex space-x-2">
                              <Button variant="outline" size="sm" className="border-gray-600">
                                <Edit className="h-4 w-4" />
                              </Button>
                              {tournament.champion_id && (
                                <Badge className="bg-yellow-600">
                                  <Crown className="h-3 w-3 mr-1" />
                                  Complete
                                </Badge>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="players">
              <Card className="bg-gray-800 border-gray-700">
                <CardHeader>
                  <CardTitle className="text-orange-400">Player Management</CardTitle>
                  <CardDescription className="text-gray-300">
                    View and manage player profiles
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <form onSubmit={handleCreatePlayer} className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-900 rounded-lg border border-gray-600">
                      <Input
                        placeholder="Player Name"
                        value={playerForm.name}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          setPlayerForm((prev: CreatePlayerInput) => ({ ...prev, name: e.target.value }))
                        }
                        className="bg-gray-800 border-gray-700 text-white"
                        required
                      />
                      <Input
                        type="email"
                        placeholder="Email"
                        value={playerForm.email}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          setPlayerForm((prev: CreatePlayerInput) => ({ ...prev, email: e.target.value }))
                        }
                        className="bg-gray-800 border-gray-700 text-white"
                        required
                      />
                      <Input
                        placeholder="Phone"
                        value={playerForm.phone || ''}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          setPlayerForm((prev: CreatePlayerInput) => ({ ...prev, phone: e.target.value || null }))
                        }
                        className="bg-gray-800 border-gray-700 text-white"
                      />
                      <Input
                        placeholder="State"
                        value={playerForm.state || ''}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          setPlayerForm((prev: CreatePlayerInput) => ({ ...prev, state: e.target.value || null }))
                        }
                        className="bg-gray-800 border-gray-700 text-white"
                      />
                      <Input
                        placeholder="City"
                        value={playerForm.city || ''}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          setPlayerForm((prev: CreatePlayerInput) => ({ ...prev, city: e.target.value || null }))
                        }
                        className="bg-gray-800 border-gray-700 text-white"
                      />
                      <Button 
                        type="submit" 
                        disabled={isLoading}
                        className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
                      >
                        Add Player
                      </Button>
                    </form>
                    
                    <div className="grid gap-4">
                      {players.map((player: Player) => (
                        <Card key={player.id} className="bg-gray-900 border-gray-600">
                          <CardContent className="p-4">
                            <div className="flex items-center space-x-4">
                              <Avatar>
                                {player.photo_url ? (
                                  <AvatarImage src={player.photo_url} alt={player.name} />
                                ) : (
                                  <AvatarFallback className="bg-orange-600 text-white">
                                    {player.name.charAt(0).toUpperCase()}
                                  </AvatarFallback>
                                )}
                              </Avatar>
                              <div className="flex-1">
                                <h3 className="font-bold text-orange-400">{player.name}</h3>
                                <p className="text-gray-300 text-sm">📧 {player.email}</p>
                                {player.phone && (
                                  <p className="text-gray-300 text-sm">📱 {player.phone}</p>
                                )}
                                {(player.city || player.state) && (
                                  <p className="text-gray-300 text-sm">
                                    📍 {player.city && player.state ? `${player.city}, ${player.state}` : player.city || player.state}
                                  </p>
                                )}
                              </div>
                              <Button variant="outline" size="sm" className="border-gray-600">
                                <Edit className="h-4 w-4" />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="create-tournament">
              <Card className="bg-gray-800 border-gray-700">
                <CardHeader>
                  <CardTitle className="text-orange-400">Create New Tournament</CardTitle>
                  <CardDescription className="text-gray-300">
                    Add a new tournament to the schedule
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateTournament} className="space-y-4">
                    <Input
                      placeholder="Tournament Name"
                      value={tournamentForm.name}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setTournamentForm((prev: CreateTournamentInput) => ({ ...prev, name: e.target.value }))
                      }
                      className="bg-gray-900 border-gray-600 text-white"
                      required
                    />
                    <Input
                      type="date"
                      value={tournamentForm.date.toISOString().split('T')[0]}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setTournamentForm((prev: CreateTournamentInput) => ({ ...prev, date: new Date(e.target.value) }))
                      }
                      className="bg-gray-900 border-gray-600 text-white"
                      required
                    />
                    <Input
                      type="number"
                      placeholder="Guaranteed Prize ($)"
                      value={tournamentForm.guaranteed_prize}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setTournamentForm((prev: CreateTournamentInput) => ({ ...prev, guaranteed_prize: parseFloat(e.target.value) || 0 }))
                      }
                      className="bg-gray-900 border-gray-600 text-white"
                      min="0"
                      step="0.01"
                      required
                    />
                    <Input
                      placeholder="Image URL (optional)"
                      value={tournamentForm.image_url || ''}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setTournamentForm((prev: CreateTournamentInput) => ({ ...prev, image_url: e.target.value || null }))
                      }
                      className="bg-gray-900 border-gray-600 text-white"
                    />
                    <Button 
                      type="submit" 
                      disabled={isLoading}
                      className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
                    >
                      {isLoading ? 'Creating...' : 'Create Tournament 🎯'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notifications">
              <Card className="bg-gray-800 border-gray-700">
                <CardHeader>
                  <CardTitle className="text-orange-400">Push Notifications</CardTitle>
                  <CardDescription className="text-gray-300">
                    Send notifications to players about tournaments and updates
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSendNotification} className="space-y-4">
                    <Input
                      placeholder="Notification Title"
                      value={notificationForm.title}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setNotificationForm((prev: SendPushNotificationInput) => ({ ...prev, title: e.target.value }))
                      }
                      className="bg-gray-900 border-gray-600 text-white"
                      required
                    />
                    <textarea
                      placeholder="Notification Message"
                      value={notificationForm.message}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                        setNotificationForm((prev: SendPushNotificationInput) => ({ ...prev, message: e.target.value }))
                      }
                      className="w-full p-3 bg-gray-900 border border-gray-600 rounded-md text-white placeholder:text-gray-400 min-h-[100px]"
                      required
                    />
                    <select
                      value={notificationForm.target_role || 'all'}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                        setNotificationForm((prev: SendPushNotificationInput) => ({ 
                          ...prev, 
                          target_role: e.target.value === 'all' ? null : e.target.value as 'player' | 'admin'
                        }))
                      }
                      className="w-full p-2 bg-gray-900 border border-gray-600 rounded-md text-white"
                    >
                      <option value="all">All Users</option>
                      <option value="player">Players Only</option>
                      <option value="admin">Admins Only</option>
                    </select>
                    <Button 
                      type="submit" 
                      disabled={isLoading}
                      className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
                    >
                      {isLoading ? 'Sending...' : 'Send Notification 📢'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}

        {error && (
          <Alert className="mt-4 bg-red-900 border-red-800">
            <AlertDescription className="text-red-300">{error}</AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );
}

export default App;
