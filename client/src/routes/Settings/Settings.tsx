import {
  Box,
  Button,
  Paper,
  Table,
  TableBody,
  TableContainer,
  TableHead,
  TextField,
} from "@material-ui/core";
import { Alert } from "@material-ui/lab";
import * as React from "react";
import { LoadingSpinner } from "../../components/LoadingSpinner";
import { StyledTableCell, StyledTableRow } from "../../components/StyledTable";
import { ConstantsPhase } from "../../models/constants.types";
import { Role, User } from "../../models/user.types";
import { updatePhase } from "../../services/api/constantsApi";
import { getAllUsers, updateUserRole } from "../../services/api/usersApi";
import { UserContext } from "../../services/UserContext";
import SupervisorAccountIcon from "@material-ui/icons/SupervisorAccount";
import { isAdmin } from "../../utils/users.utils";

const phaseLabels: Record<ConstantsPhase, string> = {
  NOMINATION: "Nominace",
  VOTING: "Hlasování",
  RESULTS: "Výsledky",
};

export const Settings: React.FC = () => {
  const { userData, setUserData } = React.useContext(UserContext);
  const [users, setUsers] = React.useState<User[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [selectedPhase, setSelectedPhase] = React.useState<ConstantsPhase>();
  const [phaseStatus, setPhaseStatus] = React.useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const currentPhase = userData?.phase;

  const handleSavePhase = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (
      !selectedPhase ||
      selectedPhase === currentPhase ||
      phaseStatus === "saving"
    ) {
      return;
    }

    setPhaseStatus("saving");
    try {
      const { phase } = await updatePhase(selectedPhase);
      setUserData((current) =>
        current.user?._id === userData?.user?._id
          ? { ...current, phase }
          : current
      );
      setSelectedPhase(undefined);
      setPhaseStatus("saved");
    } catch (error) {
      setPhaseStatus("error");
    }
  };

  React.useEffect(() => {
    const fetchData = async () => {
      await reloadUsers();
    };

    fetchData();
  }, []);

  const reloadUsers = async () => {
    const allUsers = await getAllUsers();

    setUsers(allUsers.data);
    setLoading(false);
  };

  const handleChangeAdminRole = (user: User) => {
    if (user._id && window.confirm("Chcete změnit roli?")) {
      const newRole = isAdmin(user.role)
        ? user.role.filter((r) => r !== Role.ADMIN)
        : [...user.role, Role.ADMIN];

      updateUserRole(user._id, newRole).then(() => reloadUsers());
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      <h1>Nastavení</h1>

      <Box mb={4}>
        <form onSubmit={handleSavePhase}>
          <TextField
            id="voting-phase"
            select
            SelectProps={{ native: true }}
            InputLabelProps={{ shrink: true }}
            label="Fáze ankety"
            variant="outlined"
            size="small"
            value={selectedPhase ?? currentPhase ?? ""}
            disabled={phaseStatus === "saving"}
            onChange={(event) => {
              setSelectedPhase(event.target.value as ConstantsPhase);
              setPhaseStatus("idle");
            }}
          >
            <option value="" disabled>
              Vyberte fázi
            </option>
            {Object.entries(phaseLabels).map(([phase, label]) => (
              <option key={phase} value={phase}>
                {label}
              </option>
            ))}
          </TextField>{" "}
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={
              !selectedPhase ||
              selectedPhase === currentPhase ||
              phaseStatus === "saving"
            }
          >
            {phaseStatus === "saving" ? "Ukládám…" : "Uložit fázi"}
          </Button>
        </form>
        {phaseStatus === "saved" && (
          <Alert severity="success">Fáze ankety byla změněna.</Alert>
        )}
        {phaseStatus === "error" && (
          <Alert severity="error">Fázi ankety se nepodařilo uložit.</Alert>
        )}
      </Box>

      <TableContainer component={Paper}>
        <Table aria-label="Seznam uživatelů">
          <TableHead>
            <StyledTableRow>
              <StyledTableCell>Jméno</StyledTableCell>
              <StyledTableCell>Email</StyledTableCell>
              <StyledTableCell>Role</StyledTableCell>
              <StyledTableCell>Akce</StyledTableCell>
            </StyledTableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <StyledTableRow key={`${user._id}`}>
                <StyledTableCell scope="row">{user.name}</StyledTableCell>
                <StyledTableCell scope="row">{user.email}</StyledTableCell>
                <StyledTableCell scope="row">
                  {user.role.join(", ")}
                </StyledTableCell>
                <StyledTableCell scope="row">
                  {isAdmin(user.role) ? (
                    <Button
                      variant="contained"
                      color="secondary"
                      size="small"
                      onClick={() => handleChangeAdminRole(user)}
                      startIcon={<SupervisorAccountIcon />}
                    >
                      Odebrat ADMIN roli
                    </Button>
                  ) : (
                    <Button
                      variant="contained"
                      color="primary"
                      size="small"
                      onClick={() => handleChangeAdminRole(user)}
                      startIcon={<SupervisorAccountIcon />}
                    >
                      Přidat ADMIN roli
                    </Button>
                  )}
                </StyledTableCell>
              </StyledTableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
};
